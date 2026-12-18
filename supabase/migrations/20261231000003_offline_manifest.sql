-- One hash per published lesson so the offline copy only re-downloads lessons that changed.
create or replace function public.offline_manifest()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  with
  ls as (select id, title, body, objectives from lessons where status='published'),
  sx as (select lesson_id, md5(string_agg(id::text || position || title || coalesce(body,'') || coalesce(summary,''), '' order by id)) h from lesson_sections where status='published' group by lesson_id),
  op as (select question_id, string_agg(text, '~' order by position) t from question_options group by question_id),
  qx as (select q.lesson_id, md5(string_agg(q.id::text || coalesce(q.stem,'') || coalesce(q.image,'') || coalesce(q.qtype,'') || coalesce(q.payload::text,'') || coalesce(a.explanation,'') || coalesce(a.key::text,'') || coalesce(a.correct_option_id::text,'') || coalesce(op.t,''), '' order by q.id)) h
         from questions q left join question_answers a on a.question_id=q.id left join op on op.question_id=q.id
         where q.status='published' and q.model3d is null group by q.lesson_id),
  fx as (select lesson_id, md5(string_agg(id::text || coalesce(front,'') || coalesce(back,'') || coalesce(image,'') || coalesce(image_back,''), '' order by id)) h from flashcards group by lesson_id),
  dx as (select lesson_id, md5(string_agg(id::text || coalesce(title,'') || coalesce(labeled,'') || coalesce(unlabeled,''), '' order by id)) h from diagram_cards group by lesson_id)
  select coalesce(jsonb_object_agg(ls.id, md5(coalesce(ls.title,'') || coalesce(ls.body,'') || coalesce(ls.objectives::text,'') || coalesce(sx.h,'') || coalesce(qx.h,'') || coalesce(fx.h,'') || coalesce(dx.h,''))), '{}'::jsonb)
  from ls left join sx on sx.lesson_id=ls.id left join qx on qx.lesson_id=ls.id left join fx on fx.lesson_id=ls.id left join dx on dx.lesson_id=ls.id
$$;
grant execute on function public.offline_manifest() to authenticated, anon;
