-- Five more badges with real rules, evaluated with the other badges after lessons and quizzes.
insert into public.achievements(code,name,description,position) values
 ('first_follower','First Follower','Get your first follower.',40),
 ('ten_followers','Ten Followers','Get 10 followers.',41),
 ('slides_10','Slide Reader','Finish 10 sets of slides in the library.',42),
 ('videos_10','Video Watcher','Finish 10 videos in the library.',43),
 ('comeback','Comeback','Learn again after a week away.',44) on conflict (code) do nothing;

create or replace function public._eval_achievements_more(p_uid uuid) returns void language plpgsql security definer set search_path to 'public' as $f$
declare v_f int; v_s int; v_v int; v_gap boolean;
begin
  select count(*) into v_f from follows where followee = p_uid;
  if v_f >= 1 then insert into user_achievements values (p_uid,'first_follower') on conflict do nothing; end if;
  if v_f >= 10 then insert into user_achievements values (p_uid,'ten_followers') on conflict do nothing; end if;
  select count(*) filter (where item_key !~* '^(video|yt)'), count(*) filter (where item_key ~* '^(video|yt)') into v_s, v_v from library_progress where user_id = p_uid;
  if v_s >= 10 then insert into user_achievements values (p_uid,'slides_10') on conflict do nothing; end if;
  if v_v >= 10 then insert into user_achievements values (p_uid,'videos_10') on conflict do nothing; end if;
  select exists (select 1 from (select day, lag(day) over (order by day) prev from daily_activity where user_id = p_uid and lessons >= 1) x where prev is not null and day - prev >= 8) into v_gap;
  if v_gap then insert into user_achievements values (p_uid,'comeback') on conflict do nothing; end if;
end $f$;
revoke all on function public._eval_achievements_more(uuid) from public, anon, authenticated;

do $$
declare src text; fixed text;
begin
  src := pg_get_functiondef('public._eval_achievements_extra(uuid)'::regprocedure);
  if position('_eval_achievements_more' in src) > 0 then return; end if;
  fixed := regexp_replace(src, '\nend\s*\$function\$\s*$', chr(10) || '  perform public._eval_achievements_more(p_uid);' || chr(10) || 'end' || chr(10) || '$function$');
  if fixed = src then raise exception 'no change'; end if;
  execute fixed;
end $$;
