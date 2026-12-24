-- Physiology covers in their original colours (new names, because saved pictures are kept on phones).
update public.lessons l set thumb = regexp_replace(l.thumb, '^bt-p(1a|1b|3|5)-', 'bt-c\1-')
from public.modules m where m.id = l.module_id and m.code in ('PHS 201a','PHS 201b','PHS 203','PHS 205') and l.thumb ~ '^bt-p(1a|1b|3|5)-';
