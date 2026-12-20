-- Students can suggest questions made from their own text for the shared question bank. Staff review them and choose which to add.
create table if not exists public.question_submissions (
  id uuid primary key default gen_random_uuid(),
  set_id uuid references public.text_sets(id) on delete set null,
  qkey text not null, submitter uuid not null references auth.users(id) on delete cascade,
  module_code text, stem text not null check (char_length(stem) <= 1200),
  opts jsonb not null, ans int not null check (ans >= 0), ex text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  lesson_id uuid references public.lessons(id) on delete set null,
  decided_by uuid references auth.users(id), decided_at timestamptz,
  created_at timestamptz not null default now(), unique (set_id, qkey));
alter table public.question_submissions enable row level security;
create policy qsub_own on public.question_submissions for select to authenticated using (submitter = auth.uid());

create or replace function public.question_submit(p_set uuid, p_ids text[]) returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s text_sets; q jsonb; n int := 0; idx int; oi int; opts jsonb;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into s from text_sets where id = p_set and owner = uid;
  if not found then raise exception 'not yours'; end if;
  for q in select * from jsonb_array_elements(s.qs) loop
    if p_ids is not null and not (q->>'id' = any(p_ids)) then continue; end if;
    opts := (select jsonb_agg(o->>'text' order by ord) from jsonb_array_elements(q->'options') with ordinality t(o, ord));
    idx := null;
    for oi in 0 .. jsonb_array_length(q->'options') - 1 loop
      if q->'options'->oi->>'id' = q->>'ok' then idx := oi; end if;
    end loop;
    if idx is null or opts is null then continue; end if;
    insert into question_submissions(set_id, qkey, submitter, module_code, stem, opts, ans, ex)
    values (p_set, q->>'id', uid, s.module_code, left(q->>'stem', 1200), opts, idx, coalesce(left(q->>'ex', 1000), ''))
    on conflict (set_id, qkey) do nothing;
    if found then n := n + 1; end if;
  end loop;
  return n;
end $$;

create or replace function public.question_submit_status(p_set uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('pending', count(*) filter (where status = 'pending'), 'approved', count(*) filter (where status = 'approved'),
    'rejected', count(*) filter (where status = 'rejected'), 'ids', coalesce(jsonb_agg(qkey), '[]'::jsonb))
  from question_submissions where set_id = p_set and submitter = auth.uid();
$$;

create or replace function public.admin_submissions() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'module', s.module_code, 'stem', s.stem, 'opts', s.opts, 'ans', s.ans, 'ex', s.ex, 'by', p.display_name, 'at', s.created_at) order by s.module_code nulls last, s.created_at)
      from (select * from question_submissions where status = 'pending' order by created_at limit 500) s join profiles p on p.id = s.submitter), '[]'::jsonb),
    'lessons', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'title', l.title, 'module', m.code) order by m.code, l.position)
      from lessons l join modules m on m.id = l.module_id), '[]'::jsonb));
end $$;

create or replace function public.admin_submission_decide(p_ids uuid[], p_approve boolean, p_lesson uuid) returns int
language plpgsql security definer set search_path = public as $$
declare r question_submissions; qid uuid; oid uuid; correct uuid; i int; o text; pos int; n int := 0;
begin
  if not public.is_staff() then raise exception 'forbidden'; end if;
  if p_approve and not exists (select 1 from lessons where id = p_lesson) then raise exception 'pick a lesson'; end if;
  for r in select * from question_submissions where id = any(p_ids) and status = 'pending' for update loop
    if not p_approve then
      update question_submissions set status = 'rejected', decided_by = auth.uid(), decided_at = now() where id = r.id;
    else
      if exists (select 1 from questions where lesson_id = p_lesson and stem = r.stem) then
        update question_submissions set status = 'rejected', decided_by = auth.uid(), decided_at = now() where id = r.id; continue;
      end if;
      select coalesce(max(position), 0) + 1 into pos from questions where lesson_id = p_lesson;
      insert into questions(lesson_id, stem, difficulty, topic, source_ref, position, status, kind, qtype, time_limit)
      values (p_lesson, r.stem, 2, coalesce(r.module_code, 'Student set'), 'AI-written practice question. Suggested by a student and added by staff. Not verified by a lecturer.', pos, 'draft', 'standard', 'mcq', 20) returning id into qid;
      i := 0;
      for o in select jsonb_array_elements_text(r.opts) loop
        insert into question_options(question_id, text, position) values (qid, o, i) returning id into oid;
        if i = r.ans then correct := oid; end if;
        i := i + 1;
      end loop;
      insert into question_answers(question_id, correct_option_id, explanation) values (qid, correct, r.ex);
      update questions set status = 'published' where id = qid;
      update question_submissions set status = 'approved', lesson_id = p_lesson, decided_by = auth.uid(), decided_at = now() where id = r.id;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;
grant execute on function public.question_submit(uuid, text[]), public.question_submit_status(uuid), public.admin_submissions(), public.admin_submission_decide(uuid[], boolean, uuid) to authenticated;
