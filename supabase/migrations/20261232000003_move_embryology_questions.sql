-- The embryology question book belongs to ANA 205 (General Embryology), not to the gross anatomy modules.
update public.library_items set module_code = 'ANA 205' where drive_id = '1ks193UF9Lx_JrGHUaAbSwsW0YZLxSAYu' and module_code = 'ANA 201a'
  and not exists (select 1 from public.library_items x where x.drive_id = '1ks193UF9Lx_JrGHUaAbSwsW0YZLxSAYu' and x.module_code = 'ANA 205');
do $$ begin delete from public.library_items where drive_id = '1ks193UF9Lx_JrGHUaAbSwsW0YZLxSAYu' and module_code in ('ANA 201a', 'ANA 201b'); end $$;
