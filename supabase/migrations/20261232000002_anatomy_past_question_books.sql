-- Past-question and question-bank books for ANA 201a / 201b, grouped under "Past questions:" in the Textbooks tab.
insert into public.library_items (kind, drive_id, title, module_code, topic, sort, keywords, blurb)
select 'textbook', v.id, v.title, m.code, 'Textbooks', v.sort, '', v.blurb
from (values
  ('1-QEyfdBzQcwYBVWMu75EgfszEAeV0amN', 'Past questions: Anatomy Quizbook (Baker)', 901, 'Quiz questions on anatomical terms, thorax, abdomen and pelvis, with answers'),
  ('1ks193UF9Lx_JrGHUaAbSwsW0YZLxSAYu', 'Past questions: Embryology MCQs', 902, 'Embryology multiple-choice questions'),
  ('1aR1HPopkV7r6kga9YXUZdI7jtJ3ts9HE', 'Past questions: Upper limb MCQs 1', 903, 'Upper limb multiple-choice questions'),
  ('1c80KfsfT2wQZ105MgqU45DZqoQWkNdd5', 'Past questions: Upper limb MCQs 2', 904, 'Upper limb multiple-choice questions with answers'),
  ('1cQ4lj1CMkADElwviBmFHa-pGuSfeTt32', 'Past questions: Upper limb MCQs 3', 905, 'Upper limb multiple-choice questions'),
  ('1SoNMVSXmzR1e5d_ITfYABI2FrRXNdtJ6', 'Past questions: Upper limb MCQs (Kamal)', 906, 'Upper limb multiple-choice questions'),
  ('1dRfFiCu2xDN-3ud_BQKDFw4HcYKyCi1o', 'Past questions: Self-assessment questions (Nolan)', 907, 'Short-answer anatomy questions for every region, with an answer key'),
  ('1NVBpySWeshC-PzNVbTBTSCmcy7-dMKO0', 'Past questions: Clinical anatomy MCQs (Chen)', 908, 'Clinical anatomy multiple-choice questions')
) as v(id, title, sort, blurb)
cross join (values ('ANA 201a'), ('ANA 201b')) as m(code)
where not exists (select 1 from public.library_items li where li.drive_id = v.id and li.module_code = m.code);
