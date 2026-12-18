-- Content loader helpers used to build ANA 203 (already applied in production; saved here so the repo has them).
-- Call from the SQL editor, e.g. select public._gen_lesson('{"mod":"ANA 203","pos":80,"secs":[...],"x":[...]}'::jsonb);
-- All functions are SECURITY DEFINER and are not granted to anon or authenticated.

create or replace function public._cap(x text) returns text language sql immutable as $$ select upper(left(x,1)) || substr(x,2) $$;

create or replace function public._mc(correct text, wrong text[]) returns jsonb language sql as $$
  with o as (select x, row_number() over (order by random()) n from unnest(array[correct] || wrong) x)
  select jsonb_build_object('opts', (select jsonb_agg(x order by n) from o), 'ans', (select n - 1 from o where x = correct limit 1)) $$;

create or replace function public._expand_x(xs jsonb) returns jsonb language plpgsql as $$
declare x jsonb; out jsonb := '[]'; kind text; sec int; stem text; sh jsonb; mc jsonb; secv jsonb;
begin
  for x in select * from jsonb_array_elements(coalesce(xs, '[]'::jsonb)) loop
    kind := x->>0; secv := case when (x->>1)::int > 0 then to_jsonb((x->>1)::int) else null end; stem := x->>2;
    if kind = 'order' then
      select jsonb_agg(v order by random()) into sh from jsonb_array_elements(x->3) v;
      out := out || jsonb_strip_nulls(jsonb_build_object('stem', stem, 'qtype', 'order', 'payload', jsonb_build_object('items', sh),
        'key', (select jsonb_agg((select o - 1 from jsonb_array_elements(sh) with ordinality s(v, o) where v = c.v limit 1) order by c.n) from jsonb_array_elements(x->3) with ordinality c(v, n)),
        'ex', 'Follow the order given in the notes.', 'sec', secv, 'diff', 2, 'time', 45));
    elsif kind = 'sort' then
      select jsonb_agg(v order by random()) into sh from jsonb_array_elements(x->4) v;
      out := out || jsonb_strip_nulls(jsonb_build_object('stem', stem, 'qtype', 'sort', 'payload', jsonb_build_object('items', (select jsonb_agg(v->>0 order by ord) from jsonb_array_elements(sh) with ordinality s(v, ord)), 'buckets', x->3),
        'key', (select jsonb_agg((v->>1)::int order by ord) from jsonb_array_elements(sh) with ordinality s(v, ord)),
        'ex', 'Each item belongs to the group given in the notes.', 'sec', secv, 'diff', 2, 'time', 20 + 6 * jsonb_array_length(x->4)));
    elsif kind = 'multi' then
      select jsonb_agg(v order by random()) into sh from (select v from jsonb_array_elements(x->3) v union all select v from jsonb_array_elements(x->4) v) z;
      out := out || jsonb_strip_nulls(jsonb_build_object('stem', stem, 'qtype', 'multi', 'payload', jsonb_build_object('items', sh),
        'key', (select jsonb_agg(o - 1 order by o) from jsonb_array_elements(sh) with ordinality s(v, o) where v in (select c from jsonb_array_elements(x->3) c)),
        'ex', coalesce(x->>5, 'Select every option that fits.'), 'sec', secv, 'diff', 3, 'time', 40));
    elsif kind = 'fill' then
      select jsonb_agg(v order by random()) into sh from (select v from jsonb_array_elements(x->3) v union all select v from jsonb_array_elements(x->4) v) z;
      out := out || jsonb_strip_nulls(jsonb_build_object('stem', 'Fill in the blank: ' || stem, 'qtype', 'fill', 'payload', jsonb_build_object('text', stem, 'bank', sh), 'key', x->3,
        'ex', coalesce(x->>5, 'Check the notes for this section.'), 'sec', secv, 'diff', 2, 'time', 35));
    elsif kind = 'mcq' or kind = 'cmcq' then
      mc := _mc(x->>3, array(select jsonb_array_elements_text(x->4)));
      out := out || jsonb_strip_nulls(jsonb_build_object('stem', stem, 'opts', mc->'opts', 'ans', mc->'ans', 'ex', coalesce(x->>5, ''), 'sec', secv,
        'kind', case when kind = 'cmcq' then 'clinical' else 'standard' end, 'diff', case when kind = 'cmcq' then 3 else 2 end, 'time', case when kind = 'cmcq' then 45 else 25 end));
    end if;
  end loop;
  return out;
end $$;

create or replace function public._load_lesson(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r jsonb; s jsonb; q jsonb; c jsonb; lid uuid; sid uuid; qid uuid; oid uuid; correct uuid; i int; o text; nq int := 0; nf int := 0; ns int := 0; qt text; k int; p_ int; fpos int; secs uuid[]; sec uuid; st text;
begin
  perform _admin_claim();
  for r in select * from jsonb_array_elements(p) loop
    select l.id into lid from lessons l join modules m on m.id = l.module_id where m.code = r->>'mod' and l.position = (r->>'pos')::int;
    if lid is null then continue; end if;
    if r ? 'body' then update lessons set body = r->>'body' where id = lid; end if;
    if r ? 'obj' then update lessons set objectives = array(select jsonb_array_elements_text(r->'obj')) where id = lid; end if;
    secs := '{}'; k := 0;
    for s in select * from jsonb_array_elements(coalesce(r->'secs', '[]'::jsonb)) loop
      k := k + 1; sid := null;
      select id into sid from lesson_sections where lesson_id = lid and position = k;
      if sid is null then
        insert into lesson_sections(lesson_id, position, title, body, source, textbook_ref, videos, summary, checks, status, slides, models)
        values (lid, k, s->>'title', s->>'body', 'slides', '', '[]'::jsonb, coalesce(s->>'summary', ''), coalesce(s->'checks', '[]'::jsonb), 'draft', '[]'::jsonb, '[]'::jsonb) returning id into sid;
        update lesson_sections set status = 'published' where id = sid;
        ns := ns + 1;
      end if;
      secs := secs || sid;
      for c in select * from jsonb_array_elements(coalesce(s->'cards', '[]'::jsonb)) loop
        if exists (select 1 from flashcards where lesson_id = lid and front = c->>0) then continue; end if;
        select coalesce(max(position), 0) + 1 into fpos from flashcards where lesson_id = lid;
        insert into flashcards(lesson_id, position, front, back, section_id) values (lid, fpos, c->>0, c->>1, sid);
        nf := nf + 1;
      end loop;
    end loop;
    for c in select * from jsonb_array_elements(coalesce(r->'cards', '[]'::jsonb)) loop
      if exists (select 1 from flashcards where lesson_id = lid and front = c->>0) then continue; end if;
      select coalesce(max(position), 0) + 1 into fpos from flashcards where lesson_id = lid;
      insert into flashcards(lesson_id, position, front, back) values (lid, fpos, c->>0, c->>1);
      nf := nf + 1;
    end loop;
    for q in select * from jsonb_array_elements(coalesce(r->'qs', '[]'::jsonb)) loop
      qt := coalesce(q->>'qtype', 'mcq'); st := coalesce(q->>'status', 'published');
      if exists (select 1 from questions where lesson_id = lid and stem = q->>'stem') then continue; end if;
      sec := null; if q ? 'sec' then sec := secs[(q->>'sec')::int]; end if;
      select coalesce(max(position), 0) + 1 into p_ from questions where lesson_id = lid;
      insert into questions(lesson_id, stem, difficulty, topic, source_ref, position, status, kind, qtype, payload, time_limit, section_id)
      values (lid, q->>'stem', coalesce((q->>'diff')::int, 2), coalesce(q->>'topic', 'ANA 203 Histology'),
        coalesce(q->>'src', 'AI-written for review. Not verified CCMAS content.'), p_, 'draft', coalesce(q->>'kind', 'standard'), qt, q->'payload', coalesce((q->>'time')::int, 20), sec)
      returning id into qid;
      if qt = 'mcq' then
        i := 0;
        for o in select jsonb_array_elements_text(q->'opts') loop
          insert into question_options(question_id, text, position) values (qid, o, i) returning id into oid;
          if i = (q->>'ans')::int then correct := oid; end if;
          i := i + 1;
        end loop;
        insert into question_answers(question_id, correct_option_id, explanation) values (qid, correct, coalesce(q->>'ex', ''));
      else
        insert into question_options(question_id, text, position) values (qid, 'Right', (random() < .5)::int) returning id into correct;
        insert into question_options(question_id, text, position) select qid, 'Wrong', 1 - position from question_options where id = correct;
        insert into question_answers(question_id, correct_option_id, explanation, key) values (qid, correct, coalesce(q->>'ex', ''), q->'key');
      end if;
      update questions set status = st::content_status where id = qid;
      nq := nq + 1;
    end loop;
  end loop;
  return jsonb_build_object('q', nq, 'f', nf, 's', ns);
end $$;

create or replace function public._gen_lesson_core(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  secs jsonb := '[]'; qs jsonb := '[]'; lcards jsonb := '[]'; cards jsonb; s jsonb; si int := 0; f jsonb; t text; d text; wrong text[]; mc jsonb; alt text; allf jsonb;
  fa jsonb; n int; i int; rows jsonb; keyv jsonb; lefts jsonb; rights jsonb; ns boolean;
begin
  select coalesce(jsonb_agg(jsonb_build_object('t', f2->>0, 'd', f2->>1)), '[]') into allf from jsonb_array_elements(coalesce(p->'secs', '[]'::jsonb)) s2, jsonb_array_elements(s2->'facts') f2;
  for s in select * from jsonb_array_elements(coalesce(p->'secs', '[]'::jsonb)) loop
    ns := coalesce((s->>'nosec')::boolean, false);
    if not ns then si := si + 1; end if;
    cards := '[]'; fa := s->'facts'; n := jsonb_array_length(fa);
    for f in select * from jsonb_array_elements(fa) loop
      t := f->>0; d := f->>1;
      cards := cards || jsonb_build_array(jsonb_build_array(t, _cap(d)), jsonb_build_array('Name this: ' || d, t));
      wrong := array(select x2->>'t' from jsonb_array_elements(allf) x2 where x2->>'t' <> t and x2->>'d' <> d order by random() limit 3);
      if cardinality(wrong) = 3 then
        mc := _mc(t, wrong);
        qs := qs || jsonb_build_object('stem', 'Which term fits this description: ' || d || '?', 'opts', mc->'opts', 'ans', mc->'ans', 'ex', t || ': ' || d || '.', 'sec', case when ns then 0 else si end, 'diff', 2, 'time', 20);
      end if;
      wrong := array(select _cap(x2->>'d') from jsonb_array_elements(allf) x2 where x2->>'t' <> t and x2->>'d' <> d order by random() limit 3);
      if cardinality(wrong) = 3 then
        mc := _mc(_cap(d), wrong);
        qs := qs || jsonb_build_object('stem', 'Which of these best describes ' || t || '?', 'opts', mc->'opts', 'ans', mc->'ans', 'ex', t || ': ' || d || '.', 'sec', case when ns then 0 else si end, 'diff', 2, 'time', 25);
      end if;
      keyv := jsonb_build_array(t);
      alt := trim(regexp_replace(t, '\s*\(.*\)', ''));
      if alt <> t and alt <> '' then keyv := keyv || to_jsonb(alt); end if;
      if t ~ '\(([^)]+)\)' then keyv := keyv || to_jsonb((regexp_match(t, '\(([^)]+)\)'))[1]); end if;
      qs := qs || jsonb_build_object('stem', 'Name the structure or term described: ' || d || '.', 'qtype', 'type', 'payload', jsonb_build_object('hint', 'Short answer'), 'key', keyv, 'ex', t || ': ' || d || '.', 'sec', case when ns then 0 else si end, 'diff', 3, 'time', 40);
    end loop;
    i := 0;
    while i + 3 < n loop
      select jsonb_agg(r order by random()) into rows from (
        select jsonb_build_object('s', (fa->(i+k)->>0) || ': ' || (fa->(i+k)->>1), 'v', true) r from generate_series(0, 3, 2) k
        union all
        select jsonb_build_object('s', (fa->(i+k)->>0) || ': ' || (fa->((i+k+1+((i+k)%3)) % n)->>1), 'v', false) from generate_series(1, 3, 2) k
      ) z;
      qs := qs || jsonb_build_object('stem', 'Mark each statement true or false: ' || (s->>'title') || '.', 'qtype', 'tfset',
        'payload', jsonb_build_object('items', (select jsonb_agg(_cap(e->>'s')) from jsonb_array_elements(rows) e)),
        'key', (select jsonb_agg((e->>'v')::boolean) from jsonb_array_elements(rows) e), 'ex', 'Check each term against its description in the notes.', 'sec', case when ns then 0 else si end, 'diff', 2, 'time', 50);
      i := i + 4;
    end loop;
    i := 0;
    while i + 3 < n loop
      select jsonb_agg(x2 order by random()) into rights from (select fa->(i+k)->>1 as x2 from generate_series(0, 3) k) q2;
      lefts := (select jsonb_agg(fa->(i+k)->>0 order by k) from generate_series(0, 3) k);
      qs := qs || jsonb_build_object('stem', 'Match each term to its description.', 'qtype', 'match',
        'payload', jsonb_build_object('left', lefts, 'right', (select jsonb_agg(_cap(r2 #>> '{}')) from jsonb_array_elements(rights) r2)),
        'key', (select jsonb_agg((select ord2 - 1 from jsonb_array_elements(rights) with ordinality rr(v, ord2) where v #>> '{}' = fa->(i+k)->>1 limit 1) order by k) from generate_series(0, 3) k),
        'ex', 'Match each term to its description in the notes.', 'sec', case when ns then 0 else si end, 'diff', 2, 'time', 55);
      i := i + 4;
    end loop;
    if ns then lcards := lcards || cards;
    else secs := secs || jsonb_build_object('title', s->>'title', 'body', s->>'body', 'summary', s->>'summary', 'checks', coalesce(s->'checks', '[]'), 'cards', cards);
    end if;
  end loop;
  qs := qs || coalesce(p->'extra', '[]'::jsonb);
  return _load_lesson(jsonb_build_array(jsonb_build_object('mod', p->>'mod', 'pos', p->'pos', 'obj', p->'obj', 'body', p->'body', 'secs', secs, 'qs', qs, 'cards', lcards || coalesce(p->'cards', '[]'::jsonb))));
end $$;

create or replace function public._gen_lesson(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare base jsonb; ex jsonb;
begin
  select jsonb_build_object('obj', to_jsonb(l.objectives), 'body', coalesce(l.body, '')) into ex
    from lessons l join modules m on m.id = l.module_id where m.code = p->>'mod' and l.position = (p->>'pos')::int;
  base := p || jsonb_build_object('extra', _expand_x(p->'x'));
  if jsonb_typeof(p->'obj') is distinct from 'array' then base := base || jsonb_build_object('obj', ex->'obj'); end if;
  if jsonb_typeof(p->'body') is distinct from 'string' then base := base || jsonb_build_object('body', ex->'body'); end if;
  return _gen_lesson_core(base);
end $$;

-- Copies every p_qmod-th published non-clinical question and every p_cards-th flashcard of each lesson into the Final Boss lesson.
create or replace function public._fill_boss(p_mod text, p_boss int, p_qmod int, p_cards int) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare bid uuid; q record; nq uuid; o record; nid uuid; ca record; nq_n int := 0; nc_n int := 0; mp jsonb; base int;
begin
  perform _admin_claim();
  select l.id into bid from lessons l join modules m on m.id=l.module_id where m.code=p_mod and l.position=p_boss;
  if bid is null then return jsonb_build_object('err','no boss'); end if;
  select coalesce(max(position),0) into base from questions where lesson_id=bid;
  for q in
    select qq.* from (
      select x.*, row_number() over (partition by x.lesson_id order by x.position, x.id) rn
      from questions x join lessons l on l.id=x.lesson_id join modules m on m.id=l.module_id
      where m.code=p_mod and l.position<p_boss and x.status='published' and coalesce(x.kind,'')<>'clinical') qq
    where qq.rn % p_qmod = 0 order by qq.lesson_id, qq.rn
  loop
    nq := gen_random_uuid(); base := base+1;
    insert into questions(id,lesson_id,stem,difficulty,topic,source_ref,position,status,image,section_id,kind,model3d,parts,time_limit,qtype,payload)
    values(nq,bid,q.stem,q.difficulty,q.topic,q.source_ref,base,'draft',q.image,null,q.kind,q.model3d,q.parts,q.time_limit,q.qtype,q.payload);
    mp := '{}'::jsonb;
    for o in select * from question_options where question_id=q.id order by position loop
      nid := gen_random_uuid();
      insert into question_options(id,question_id,text,position) values(nid,nq,o.text,o.position);
      mp := mp || jsonb_build_object(o.id::text, nid::text);
    end loop;
    for ca in select * from question_answers where question_id=q.id loop
      insert into question_answers(question_id,correct_option_id,explanation,option_notes,key)
      values(nq, case when ca.correct_option_id is null then null else (mp->>ca.correct_option_id::text)::uuid end, ca.explanation, ca.option_notes, ca.key);
    end loop;
    update questions set status='published' where id=nq;
    nq_n := nq_n+1;
  end loop;
  select coalesce(max(position),0) into base from flashcards where lesson_id=bid;
  insert into flashcards(lesson_id,position,front,back,image,image_back,section_id)
  select bid, base+row_number() over (order by l.position, f.position), f.front, f.back, f.image, f.image_back, null
  from (select f.*, row_number() over (partition by f.lesson_id order by f.position, f.id) rn from flashcards f) f
  join lessons l on l.id=f.lesson_id join modules m on m.id=l.module_id
  where m.code=p_mod and l.position<p_boss and f.rn % p_cards = 0;
  get diagnostics nc_n = row_count;
  return jsonb_build_object('q',nq_n,'c',nc_n);
end $$;

revoke all on function public._load_lesson(jsonb), public._gen_lesson_core(jsonb), public._gen_lesson(jsonb), public._fill_boss(text,int,int,int) from public, anon, authenticated;
