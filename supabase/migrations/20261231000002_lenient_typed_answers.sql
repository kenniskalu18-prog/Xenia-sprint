-- Typed answers: a learner who types the main keyword (e.g. "flexion" for "Elbow flexion") is correct.
create or replace function public._near_answer(k text, r text)
returns boolean language plpgsql immutable as $$
declare kw text[] := public._words(k); rw text[] := public._words(r); w text; hit int := 0; ok boolean; main text := ''; a text; mainhit boolean := false;
begin
  if cardinality(rw) = 0 or cardinality(kw) = 0 then return false; end if;
  -- every word typed must be a word of the answer (or a close spelling of one)
  foreach w in array rw loop
    ok := exists (select 1 from unnest(kw) x where x = w or (length(x) >= 6 and length(w) >= 6 and left(x, 6) = left(w, 6)));
    if not ok then return false; end if;
  end loop;
  foreach a in array kw loop if length(a) > length(main) then main := a; end if; end loop;
  foreach a in array kw loop
    if exists (select 1 from unnest(rw) y where a = y or (length(a) >= 6 and length(y) >= 6 and left(a, 6) = left(y, 6))) then
      hit := hit + 1;
      if a = main then mainhit := true; end if;
    end if;
  end loop;
  if cardinality(kw) = 1 then return hit = 1; end if;
  -- a short answer (up to 3 words) is right when its main keyword is typed
  if cardinality(kw) <= 3 and mainhit and length(main) >= 5 then return true; end if;
  return hit::numeric / cardinality(kw) >= 0.6;
end $$;
