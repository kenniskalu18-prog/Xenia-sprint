-- 3D covers for the rest of embryology (the earlier e- and ana205- pictures stay in the repo).
update public.lessons l set thumb = v.t from public.modules m, (values
 (10,'bt-ana205-9'),(20,'bt-ana205-1'),(30,'bt-ana205-1'),(40,'bt-ana205-2'),(50,'bt-ana205-2'),(60,'bt-ana205-2'),
 (70,'bt-ana205-3'),(80,'bt-ana205-3'),(90,'bt-ana205-3'),(100,'bt-ana205-4'),(110,'bt-ana205-5'),(120,'bt-ana205-6'),
 (130,'bt-ana205-6'),(140,'bt-ana205-7'),(150,'bt-ana205-6'),(160,'bt-ana205-6'),(170,'bt-ana205-7'),(180,'bt-ana205-7'),
 (190,'bt-ana205-8'),(200,'bt-ana205-8'),(210,'bt-ana205-9'),(220,'bt-ana205-9'),(230,'bt-ana205-9'),(240,'bt-ana205-9'),
 (250,'bt-ana205-9'),(260,'bt-ana205-9'),(270,'bt-ana205-9'),(280,'bt-ana205-10'),(290,'bt-ana205-10'),(300,'bt-ana205-10'),
 (310,'bt-ana205-10'),(320,'bt-ana205-10'),(330,'bt-ana205-11'),(340,'bt-ana205-11'),(350,'bt-ana205-11'),(360,'bt-ana205-11'),
 (370,'bt-ana205-11'),(380,'bt-ana205-12'),(390,'bt-ana205-12'),(400,'bt-ana205-12'),(410,'bt-ana205-12'),
 (510,'bt-emb-torch'),(2000,'bt-ana205-11')) v(pos,t)
where m.id = l.module_id and m.code = 'ANA 205' and l.position = v.pos and l.status = 'published';
