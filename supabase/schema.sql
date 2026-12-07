-- Run in Supabase: SQL Editor > New query > Run
-- Course ids must match the ids in COURSES (index.html):
-- guitar, bass, acoustic-guitar, music-theory, computing, pc-repair, gamedev, sketchup, blender

create table enrollments (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users not null,
  course text not null,
  progress int not null default 0 check (progress between 0 and 100),
  unique (user_id, course)
);

create table grades (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users not null,
  course text not null,
  assessment text not null,
  score numeric(4,1) not null,
  created_at timestamptz not null default now()
);

create table submissions (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users not null,
  course text not null,
  type text not null check (type in ('video','exam')),
  title text not null,
  content text not null,
  status text not null default 'pending' check (status in ('pending','reviewed')),
  feedback text,
  created_at timestamptz not null default now()
);

create table certificates (
  code text primary key,
  student_name text not null,
  course text not null,
  issued_at date not null default current_date
);

-- Security: each student only sees their own data
alter table enrollments enable row level security;
alter table grades enable row level security;
alter table submissions enable row level security;
alter table certificates enable row level security;

create policy "students read own enrollments" on enrollments for select using (auth.uid() = user_id);
create policy "students read own grades" on grades for select using (auth.uid() = user_id);
create policy "students read own submissions" on submissions for select using (auth.uid() = user_id);
create policy "students create own submissions" on submissions for insert
  with check (auth.uid() = user_id and status = 'pending' and feedback is null);
-- Certificates have no public policy: they can only be checked through the function below.

create or replace function validate_certificate(cert_code text)
returns table (student_name text, course text, issued_at date)
language sql security definer set search_path = public as $$
  select c.student_name, c.course, c.issued_at from certificates c
  where upper(c.code) = upper(cert_code);
$$;
grant execute on function validate_certificate(text) to anon, authenticated;

-- The teacher manages grades, progress, certificates and reviews submissions
-- directly in the Supabase Table Editor, which bypasses these rules.
