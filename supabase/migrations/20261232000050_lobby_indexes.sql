create index if not exists question_options_qid_idx on public.question_options(question_id);
create index if not exists questions_lesson_idx on public.questions(lesson_id);
create index if not exists lobby_players_lobby_idx on public.lobby_players(lobby_id);
