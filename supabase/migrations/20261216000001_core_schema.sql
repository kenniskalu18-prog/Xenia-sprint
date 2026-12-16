-- Xenia Sprint core schema (Phase 1). All timestamps UTC; cohort-local days use app_settings.timezone.
create extension if not exists pgcrypto;

create type public.app_role as enum ('student','editor','moderator','admin','super_admin');
create type public.content_status as enum ('draft','in_review','approved','published','archived');

create table public.app_settings (
  id boolean primary key default true check (id),
  timezone text not null default 'Africa/Lagos',
  xp_rules jsonb not null default '{"lesson_complete":10,"correct_answer":2,"quiz_complete":5,"perfect_quiz":10,"unit_complete":50}',
  early_start_hour int not null default 8,
  monthly_prize_cap_ngn int not null default 2000 check (monthly_prize_cap_ngn <= 2000)
);
insert into public.app_settings default values;

create table public.cohorts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  level text not null default '100L',
  created_at timestamptz not null default now()
);

create table public.invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and length(code) between 4 and 40),
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  max_uses int check (max_uses is null or max_uses > 0),
  uses int not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 2 and 40),
  avatar text not null default 'bee-welcome',
  cohort_id uuid references public.cohorts(id),
  daily_goal_lessons int not null default 1 check (daily_goal_lessons between 1 and 10),
  show_on_leaderboards boolean not null default true,
  status text not null default 'active' check (status in ('active','suspended')),
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- content
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  color text not null default '#D6AD18',
  position int not null default 0,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);
create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position int not null default 0,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now()
);
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  objectives text[] not null default '{}',
  body text not null default '',
  source_ref text not null default '',
  is_sample boolean not null default false,
  prerequisite_lesson_id uuid references public.lessons(id) on delete set null,
  position int not null default 0,
  status public.content_status not null default 'draft',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  stem text not null,
  difficulty int not null default 2 check (difficulty between 1 and 3),
  topic text not null default '',
  source_ref text not null default '',
  position int not null default 0,
  status public.content_status not null default 'draft',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  text text not null,
  position int not null default 0
);
-- answer key kept apart so students can never read it before answering
create table public.question_answers (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_option_id uuid not null references public.question_options(id),
  explanation text not null default '',
  option_notes jsonb not null default '{}'
);
create table public.content_reviews (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (item_type in ('course','module','lesson','question')),
  item_id uuid not null,
  reviewer_id uuid not null references auth.users(id),
  decision text not null check (decision in ('approved','rejected','comment')),
  comment text not null default '',
  created_at timestamptz not null default now()
);

-- learner state
create table public.course_enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  score int not null, total int not null,
  created_at timestamptz not null default now()
);
create table public.quiz_responses (
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  option_id uuid references public.question_options(id),
  is_correct boolean not null,
  primary key (attempt_id, question_id)
);
create table public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid references public.courses(id),
  amount int not null check (amount > 0),
  reason text not null,
  source_type text not null,
  source_id uuid,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);
create index on public.xp_events (user_id, created_at);
create index on public.xp_events (course_id, created_at);
create table public.daily_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  lessons int not null default 0,
  primary key (user_id, day)
);
create table public.achievements (
  code text primary key, name text not null, description text not null, position int not null default 0
);
create table public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null references public.achievements(code),
  earned_at timestamptz not null default now(),
  primary key (user_id, code)
);

-- governance / ops
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid references public.questions(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (length(reason) between 3 and 500),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid references public.cohorts(id),
  title text not null, body text not null default '',
  published boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table public.audit_logs (
  id bigserial primary key,
  actor_id uuid, action text not null, entity text not null, entity_id text,
  detail jsonb not null default '{}', created_at timestamptz not null default now()
);
-- Monthly award record. Prize value is hard-capped at NGN 2,000 by constraint.
create table public.monthly_awards (
  id uuid primary key default gen_random_uuid(),
  month date not null check (date_trunc('month', month) = month),
  cohort_id uuid not null references public.cohorts(id),
  winner_id uuid references auth.users(id),
  prize_type text not null default 'recognition_only' check (prize_type in ('cash','data','recognition_only')),
  approved_value_ngn int not null default 0 check (approved_value_ngn between 0 and 2000),
  approval_status text not null default 'pending' check (approval_status in ('pending','approved','rejected')),
  fulfilment_status text not null default 'not_started' check (fulfilment_status in ('not_started','pending','fulfilled','cancelled')),
  adjustment_reason text not null default '',
  created_at timestamptz not null default now(),
  unique (month, cohort_id),
  check (prize_type = 'recognition_only' or approved_value_ngn > 0 or approval_status <> 'approved')
);
