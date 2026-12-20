-- Streak broken screen: remember a streak that just ended so the app can say so once.
alter table public.streak_state add column if not exists lost int not null default 0;
alter table public.streak_state add column if not exists lost_on date;

do $$ declare d text; begin
  d := pg_get_functiondef('public._streak_tick(uuid)'::regprocedure);
  d := replace(d, E'      update public.streak_state set freezes = freezes - gap, saved_days = gap where user_id = uid;\n    end if;',
  E'      update public.streak_state set freezes = freezes - gap, saved_days = gap where user_id = uid;\n    elsif st.lost_on is distinct from lastcov then\n      select x.cur into c from public._streak_cur(uid, lastcov) x;\n      if c >= 2 then update public.streak_state set lost = c, lost_on = lastcov where user_id = uid; end if;\n    end if;');
  execute d;
  d := pg_get_functiondef('public.streak_celebration()'::regprocedure);
  d := replace(d, E'  select coalesce(sum(lessons),0) into tl', E'  if st.lost > 0 and c < 2 then\n    return jsonb_build_object(''kind'', ''broken'', ''lost'', st.lost, ''freezes'', st.freezes);\n  end if;\n  select coalesce(sum(lessons),0) into tl');
  execute d;
  d := pg_get_functiondef('public.streak_ack(int)'::regprocedure);
  d := replace(d, 'set saved_days = 0', 'set saved_days = 0, lost = 0');
  execute d;
end $$;
