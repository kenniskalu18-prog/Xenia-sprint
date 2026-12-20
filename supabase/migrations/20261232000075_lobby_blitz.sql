-- Live room from a Blitz: the host's topics, level and question count are stored on the lobby and used when it starts.
alter table public.lobbies add column if not exists lessons uuid[], add column if not exists level text, add column if not exists qn int;
-- lobby_create_blitz(p_lessons, p_level, p_n, p_max) and the patched lobby_start (filters on l.lessons, l.level, limit l.qn) were applied live through the SQL console.
