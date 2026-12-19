-- New learners start with a random Xenia character as their profile picture.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare picks text[] := array['blitz','heartley','neura','femo','lungo','nephra','flexo','mito','helix','beaker','scopey','cranio','optic','capsule','germina','stetho'];
begin
  insert into public.profiles (id, display_name, avatar)
  values (new.id, 'Scholar-' || substr(md5(new.id::text), 1, 5), 'bee-' || picks[1 + floor(random() * array_length(picks, 1))::int]);
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
