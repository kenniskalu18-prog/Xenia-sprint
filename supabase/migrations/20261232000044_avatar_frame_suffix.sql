alter table public.profiles drop constraint if exists profiles_avatar_shape;
alter table public.profiles add constraint profiles_avatar_shape check (
  avatar ~ '^bee-[a-z]+(\|(gold|aurora|flame|ocean))?$' or avatar ~ '^[0-9a-f-]{36}/[0-9]{10,16}\.jpg(\|(gold|aurora|flame|ocean))?$');
