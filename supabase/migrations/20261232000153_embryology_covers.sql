-- New 3D cover pictures for the later embryology topics, in place of the line drawings.
update public.lessons l set thumb = v.t from (values
  ('0af7fc01-f20e-4024-b1ce-ae4dc318441f'::uuid, 'bt-emb-membranes'),
  ('4bcfed1e-fab7-4d3d-84c3-2f3edbaa2a8b', 'bt-emb-placenta'),
  ('682e8af8-5ac0-481d-8235-c5c83c249c27', 'bt-emb-previa'),
  ('f349d2f7-24f0-414c-9989-a3ea04fce587', 'bt-emb-cord'),
  ('b5902126-0b86-4f25-9f42-b34698d7139c', 'bt-emb-twins'),
  ('ba1d443e-f3d4-4a59-8995-bf68cd2ffc62', 'bt-emb-villi'),
  ('1263275a-d618-4341-a957-a6a835934e72', 'bt-emb-limbs'),
  ('2f55edff-d3ef-4185-906c-e68017a43007', 'bt-emb-teratology'),
  ('8ef224c7-5f60-49e9-9006-c332a1362db0', 'bt-emb-torch'),
  ('12e64969-ce9c-4702-95f5-2a83fe070a48', 'bt-emb-anomalies'),
  ('a6a4b6d8-fd71-4079-b8f5-a298d55cd4d4', 'bt-emb-prenatal'),
  ('42a6a7a0-d147-43af-ade6-fd9d5b428bd6', 'bt-emb-fertility')
) as v(id, t) where l.id = v.id;
