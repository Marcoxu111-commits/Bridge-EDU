-- Bridge EDU — Supabase schema
-- Run this whole file in the Supabase SQL editor (or `supabase db push`).
-- Security model: the Next.js API routes use the SERVICE ROLE key server-side.
-- RLS is enabled on every table and no anon/authenticated policies are granted,
-- so clients can never read or write tables directly — all access flows through
-- the API, which authenticates users itself.

create extension if not exists "pgcrypto";

-- ============ people ============

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'tutor', 'admin')),
  full_name text not null,
  email text not null,
  phone text,
  avatar_seed text,
  created_at timestamptz not null default now()
);

create table if not exists student_profiles (
  user_id uuid primary key references profiles (id) on delete cascade,
  grade_level int not null check (grade_level between 1 and 12),
  school text,
  school_board text,
  region text,
  subjects_needed text[] not null default '{}',
  languages text[] not null default '{}',
  weekly_minutes_target int not null default 60,
  connection_quality text not null default 'good'
    check (connection_quality in ('good', 'limited', 'low_data')),
  learning_needs text,
  guardian_name text,
  guardian_email text,
  guardian_phone text,
  consent_status text not null default 'pending'
    check (consent_status in ('pending', 'granted', 'declined')),
  consent_signed_at timestamptz
);

create table if not exists tutor_profiles (
  user_id uuid primary key references profiles (id) on delete cascade,
  school text,
  grade_level int,
  bio text,
  subjects text[] not null default '{}',
  teach_grade_levels int[] not null default '{}',
  languages text[] not null default '{}',
  timezone text not null default 'America/Toronto',
  daily_cap_minutes int not null default 120,
  weekly_cap_minutes int not null default 300,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'active', 'suspended')),
  review_notes text,
  approved_at timestamptz
);

create table if not exists availability_windows (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references profiles (id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  start_minute int not null check (start_minute between 0 and 1439),
  end_minute int not null check (end_minute between 1 and 1440),
  unique (tutor_id, weekday, start_minute)
);

-- ============ classes & sessions ============

create table if not exists classes (
  id text primary key,
  name text not null,
  subject text not null,
  level text not null,
  curriculum_tag text,
  description text,
  tutor_id uuid references profiles (id) on delete set null,
  supervisor_id uuid references profiles (id) on delete set null,
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists class_enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id text not null references classes (id) on delete cascade,
  student_id uuid not null references profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (class_id, student_id)
);

create table if not exists sessions (
  id text primary key,
  title text not null,
  subject text not null,
  tutor_id uuid not null references profiles (id),
  student_id uuid references profiles (id),
  class_id text references classes (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'no_show', 'cancelled')),
  series_id text,
  daily_room_name text,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists sessions_tutor_idx on sessions (tutor_id);
create index if not exists sessions_student_idx on sessions (student_id);
create index if not exists sessions_class_idx on sessions (class_id);
create index if not exists sessions_starts_idx on sessions (starts_at);

create table if not exists attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references sessions (id) on delete cascade,
  student_id uuid not null references profiles (id) on delete cascade,
  status text not null check (status in ('present', 'late', 'absent', 'excused')),
  minutes int not null default 0,
  participation int check (participation between 1 and 5),
  recorded_by uuid references profiles (id),
  unique (session_id, student_id)
);

create table if not exists session_messages (
  id text primary key,
  session_id text not null references sessions (id) on delete cascade,
  author_id uuid not null references profiles (id),
  author_role text not null,
  author_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists session_messages_session_idx on session_messages (session_id, created_at);

-- ============ diagnostics ============

create table if not exists assessment_attempts (
  id text primary key,
  student_id uuid not null references profiles (id) on delete cascade,
  subject text not null check (subject in ('math', 'english')),
  grade_band text not null,
  kind text not null default 'initial' check (kind in ('initial', 'followup')),
  item_ids jsonb not null default '[]',
  answers jsonb not null default '[]',
  correct jsonb not null default '[]',
  score_pct int,
  skill_scores jsonb,
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);
create index if not exists assessment_attempts_student_idx on assessment_attempts (student_id);

-- ============ resources & homework ============

create table if not exists resources (
  id text primary key,
  title text not null,
  description text,
  type text not null check (type in (
    'lesson_material', 'homework', 'recording', 'pronunciation_guide',
    'class_note', 'flashcards', 'worksheet'
  )),
  subject text,
  level text,
  curriculum_tag text,
  class_id text references classes (id) on delete set null,
  url text,
  content text,
  low_data boolean not null default true,
  size_kb int,
  due_at timestamptz,
  created_by uuid references profiles (id),
  created_at timestamptz not null default now()
);
create index if not exists resources_class_idx on resources (class_id);
create index if not exists resources_type_idx on resources (type);

create table if not exists homework_submissions (
  id uuid primary key default gen_random_uuid(),
  homework_id text not null references resources (id) on delete cascade,
  student_id uuid not null references profiles (id) on delete cascade,
  note text,
  submitted_at timestamptz not null default now(),
  unique (homework_id, student_id)
);

-- ============ feedback & safeguarding ============

create table if not exists feedback_entries (
  id text primary key,
  kind text not null check (kind in ('platform', 'session')),
  session_id text references sessions (id) on delete set null,
  from_user_id uuid not null references profiles (id),
  from_role text not null,
  about_user_id uuid references profiles (id),
  rating int not null check (rating between 1 and 5),
  comment text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists safeguarding_reports (
  id text primary key,
  reporter_id uuid references profiles (id) on delete set null,
  anonymous boolean not null default false,
  session_id text references sessions (id) on delete set null,
  class_id text references classes (id) on delete set null,
  subject_user_id uuid references profiles (id) on delete set null,
  category text not null check (category in (
    'inappropriate_conduct', 'safety_concern', 'privacy_concern',
    'technical_issue', 'other'
  )),
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  details text not null,
  status text not null default 'open'
    check (status in ('open', 'under_review', 'action_taken', 'escalated', 'closed')),
  review_notes text,
  reviewed_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists tutor_assessments (
  id text primary key,
  tutor_id uuid not null references profiles (id) on delete cascade,
  subject text not null,
  scenario text not null,
  persona text,
  topic text,
  messages jsonb not null default '[]',
  scores jsonb,
  feedback jsonb,
  passed boolean,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists tutor_assessments_tutor_idx on tutor_assessments (tutor_id);

-- ============ security ============
-- RLS on: no anon/authenticated policies exist, so browser clients can do
-- nothing directly. The server (service role) bypasses RLS and performs every
-- read/write after authenticating the user itself.
alter table profiles enable row level security;
alter table student_profiles enable row level security;
alter table tutor_profiles enable row level security;
alter table availability_windows enable row level security;
alter table classes enable row level security;
alter table class_enrollments enable row level security;
alter table sessions enable row level security;
alter table attendance_records enable row level security;
alter table session_messages enable row level security;
alter table assessment_attempts enable row level security;
alter table resources enable row level security;
alter table homework_submissions enable row level security;
alter table feedback_entries enable row level security;
alter table safeguarding_reports enable row level security;
alter table tutor_assessments enable row level security;
