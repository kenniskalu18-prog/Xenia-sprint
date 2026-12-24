-- Theory questions: typed or spoken answers marked against the key points of the model answer, and longer timers for them.
alter table public.questions drop constraint questions_time_limit_check;
alter table public.questions add constraint questions_time_limit_check check (time_limit between 15 and 300);

-- A key point counts when the answer mentions at least two in five of its words (numbers: within 1%).
create or replace function public.grade_explain(k jsonb, r text) returns boolean language plpgsql immutable set search_path = public as $$
declare t text; toks text[]; pt jsonb; w text; hit int; got int := 0; n int;
begin
  t := regexp_replace(lower(coalesce(r, '')), '(\d),(\d)', '\1\2', 'g');
  t := regexp_replace(regexp_replace(t, '[^a-z0-9.]+', ' ', 'g'), '\.(?!\d)', ' ', 'g');
  toks := array_remove(regexp_split_to_array(t, '\s+'), '');
  if cardinality(toks) is null then return false; end if;
  for pt in select * from jsonb_array_elements(k -> 'points') loop
    hit := 0; n := jsonb_array_length(pt);
    for w in select * from jsonb_array_elements_text(pt) loop
      if w ~ '^\d+(\.\d+)?$' then
        if exists (select 1 from unnest(toks) y where case when y ~ '^\d+(\.\d+)?$' then abs(y::numeric - w::numeric) <= 0.01 * abs(w::numeric) else false end) then hit := hit + 1; end if;
      elsif exists (select 1 from unnest(toks) y where left(y, 6) = left(w, 6)) then hit := hit + 1;
      end if;
    end loop;
    if n > 0 and hit >= ceil(n * 0.4) then got := got + 1; end if;
  end loop;
  return got >= greatest(1, coalesce((k ->> 'need')::int, 1));
end $$;

do $$
declare d text;
begin
  d := pg_get_functiondef('public.grade_x(uuid,jsonb)'::regprocedure);
  execute replace(d, 'elsif qt = ''multi'' then', 'elsif qt = ''explain'' then
    good := public.grade_explain(k, p_resp #>> ''{}'');
  elsif qt = ''multi'' then');
end $$;
