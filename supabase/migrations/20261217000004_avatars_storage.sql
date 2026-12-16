-- Profile pictures: public-read bucket, each user can write only inside their own folder.
-- Small, image-only uploads (client resizes to ~256px). profiles.avatar holds either 'bee-<pose>' or '<uid>/<timestamp>.jpg'.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 307200, array['image/jpeg','image/webp','image/png'])
on conflict (id) do update set public = true, file_size_limit = 307200, allowed_mime_types = excluded.allowed_mime_types;

create policy avatars_select_own on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update_own on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- The avatar value is only ever rendered if it matches one of the two safe shapes.
alter table public.profiles add constraint profiles_avatar_shape
  check (avatar ~ '^bee-[a-z]+$' or avatar ~ '^[0-9a-f-]{36}/[0-9]{10,16}\.jpg$');
