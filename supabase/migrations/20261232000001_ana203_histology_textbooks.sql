-- ANA 203: class histology textbooks (Drive ids), replacing the web-linked OpenStax / Oregon State entries.
insert into public.library_items (kind, drive_id, title, module_code, topic, sort, blurb) values
('textbook','1C0p3c52NqrvRk82NiUxdTll6aubXDVCA','BRS Histology','ANA 203','Textbooks',10,'Concise histology review with chapter summaries and questions.'),
('textbook','1Nf67k7kYD8FsOGJmxbjejynb7LzrdVCa','Inderbir Singh: Histology','ANA 203','Textbooks',11,'Core histology textbook covering the basic tissues and organ systems.'),
('textbook','1QhIGegIi9C-etkijbwBCq5vYb4Fp0zbn','Atlas of Histology, 13th edition','ANA 203','Textbooks',12,'Micrograph atlas to learn how tissues look under the microscope.'),
('textbook','1tuTDKNxP5JtDe-eBnDWr6-sGZ-oIhY9s','Atlas of Histology, 12th edition','ANA 203','Textbooks',13,'Earlier edition of the micrograph atlas.'),
('textbook','1_LI2pFJYFduE8xvZD4UMag1t-oHTgX8K','General histology notes','ANA 203','Textbooks',14,'Short general notes on histology.')
on conflict do nothing;
do $$ begin
  delete from public.library_items where module_code = 'ANA 203' and kind = 'textbook'
    and (drive_id like 'https://med.libretexts.org/%' or drive_id like 'https://open.oregonstate.education/%');
end $$;

update public.library_items set title = 'BRS Cell Biology and Histology, 8th edition', blurb = 'Board-review style summaries and questions on cell biology and histology.' where drive_id = '1C0p3c52NqrvRk82NiUxdTll6aubXDVCA';
update public.library_items set title = 'diFiore''s Atlas of Histology, 12th edition' where drive_id = '1tuTDKNxP5JtDe-eBnDWr6-sGZ-oIhY9s';
update public.library_items set title = 'Atlas of Histology, 13th edition (Eroschenko)' where drive_id = '1QhIGegIi9C-etkijbwBCq5vYb4Fp0zbn';

-- Gross anatomy atlas for the upper and lower limb modules.
insert into public.library_items (kind, drive_id, title, module_code, topic, sort, blurb) values
('textbook','1EX-WvNSn-g7Z3o-ZEvZO0N5vtQxWsro1','Netter: Atlas of Human Anatomy','ANA 201a','Textbooks',20,'Gross anatomy atlas with plates of the upper limb.'),
('textbook','1EX-WvNSn-g7Z3o-ZEvZO0N5vtQxWsro1','Netter: Atlas of Human Anatomy','ANA 201b','Textbooks',20,'Gross anatomy atlas with plates of the lower limb.');

insert into public.library_items (kind, drive_id, title, module_code, topic, sort, blurb) values
('textbook','19ONYaD6geW2actFFzTiV9GhE9rAcMD7-','High-Yield Gross Anatomy (Dudek and Louis)','ANA 201a','Textbooks',21,'Concise gross anatomy review with clinical points. Chapter 20 covers the upper limb.'),
('textbook','19ONYaD6geW2actFFzTiV9GhE9rAcMD7-','High-Yield Gross Anatomy (Dudek and Louis)','ANA 201b','Textbooks',21,'Concise gross anatomy review with clinical points. Chapter 21 covers the lower limb.');
