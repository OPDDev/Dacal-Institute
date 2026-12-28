-- Instituto Dacal: Supabase schema. Safe to run more than once.
-- Make the admin account (the teacher) after signing up on the site:
--   update profiles set role = 'admin' where email = 'your@email.com';

-- ============ Tables ============
create table if not exists courses (
  id text primary key,
  name text not null
);

alter table courses add column if not exists category text not null default 'Geral';
alter table courses add column if not exists price numeric(10,2) not null default 0;
alter table courses add column if not exists tagline text not null default '';
alter table courses add column if not exists schedule text not null default '';
alter table courses add column if not exists teacher text not null default '';
alter table courses add column if not exists is_active boolean not null default true;

-- Keep in sync with js/data/courses.js
insert into courses (id, name) values
('guitar', 'Guitarra'),
  ('acoustic-guitar', 'Violão'),
  ('music-theory', 'Teoria Musical (Toque sem Cifras)'),
  ('pc-repair', 'Montagem e Manutenção de Computadores'),
  ('robotics', 'Robótica'),
  ('gamedev', 'Desenvolvimento de Games 3D'),
  ('blender', 'Blender'),
  ('sketchup', 'SketchUp')
  on conflict (id) do update set name = excluded.name;

  update courses set
    category = 'Música',
    price = 80,
    tagline = 'Aprenda guitarra com aulas personalizadas para a sua evolução.',
    schedule = '1h',
    teacher = 'Oscar Dacal'
  where id = 'guitar';
  update courses set
    category = 'Música',
    price = 80,
    tagline = 'Desenvolva sua prática no violão com acompanhamento personalizado.',
    schedule = '1h',
    teacher = 'Oscar Dacal'
  where id = 'acoustic-guitar';
  update courses set
    category = 'Música',
    price = 80,
    tagline = 'Aprenda teoria musical com o método Toque sem Cifras.',
    schedule = '30 min presencial ou remoto + 30 min de conteúdo semanal dinâmico online',
    teacher = 'Oscar Dacal'
  where id = 'music-theory';
  update courses set
    category = 'Tecnologia',
    price = 160,
    tagline = 'Aprenda montagem e manutenção de computadores com atividades práticas.',
    schedule = '1h30 presencial + 30 min de conteúdo remoto semanal dinâmico online',
    teacher = 'Oscar Dacal'
  where id = 'pc-repair';
  update courses set
    category = 'Tecnologia',
    price = 160,
    tagline = 'Explore robótica por meio de atividades práticas e conteúdo online.',
    schedule = '1h30 presencial + 30 min de conteúdo remoto semanal dinâmico online',
    teacher = 'Oscar Dacal'
  where id = 'robotics';
  update courses set
    category = 'Tecnologia',
    price = 150,
    tagline = 'Conheça o desenvolvimento de games 3D com aulas práticas.',
    schedule = '1h30 presencial ou remoto + 30 min de conteúdo semanal dinâmico online',
    teacher = 'Oscar Dacal'
  where id = 'gamedev';
  update courses set
    category = 'Design 3D',
    price = 100,
    tagline = 'Explore a criação 3D com Blender em aulas práticas.',
    schedule = '1h30 presencial + 30 min de conteúdo remoto semanal dinâmico online',
    teacher = 'Oscar Dacal'
  where id = 'blender';
  update courses set
    category = 'Design 3D',
    price = 150,
    tagline = 'Aprenda modelagem 3D com SketchUp.',
    schedule = '1h presencial + 30 min de conteúdo remoto semanal dinâmico online',
    teacher = 'Yane Alves'
  where id = 'sketchup';

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  email text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

-- A row here means the teacher released the course for that student.
create table if not exists enrollments (
  user_id uuid not null references profiles on delete cascade,
  course text not null references courses on delete cascade,
  granted_at timestamptz not null default now(),
  primary key (user_id, course)
);

-- Step = a section of a course. max_points is null when the step has no practical content.
create table if not exists steps (
  id uuid primary key default gen_random_uuid(),
  course text not null references courses on delete cascade,
  position int not null default 1,
  title text not null,
  max_points numeric(5,1) check (max_points is null or max_points >= 0),
  created_at timestamptz not null default now()
);
create index if not exists steps_course_position_idx on steps (course, position);

-- Content lives apart from the step so locked content never reaches the student (see policies).
-- blocks: [{"type":"text","text":"..."}, {"type":"video","url":"..."},
--          {"type":"form","fields":[{"id":"link","label":"...","kind":"text|textarea|link"}]}]
create table if not exists step_content (
  step_id uuid primary key references steps on delete cascade,
  blocks jsonb not null default '[]'
);

-- Per student and step: unlocked by the teacher, score and feedback given by the teacher.
create table if not exists student_steps (
  user_id uuid not null references profiles on delete cascade,
  step_id uuid not null references steps on delete cascade,
  unlocked boolean not null default true,
  score numeric(5,1) check (score is null or score >= 0),
  feedback text,
  completed boolean not null default false,
  primary key (user_id, step_id)
);

create table if not exists step_answers (
  user_id uuid not null references profiles on delete cascade,
  step_id uuid not null references steps on delete cascade,
  answers jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, step_id)
);

create table if not exists certificates (
  code text primary key,
  student_name text not null,
  course text not null,
  issued_at date not null default current_date
);

-- ============ Functions and triggers ============
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Accounts created before this script ran
insert into profiles (id, full_name, email)
select id, coalesce(raw_user_meta_data ->> 'full_name', email), email from auth.users
on conflict (id) do nothing;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function admin_update_profile(
  p_user_id uuid,
  p_full_name text,
  p_email text,
  p_role text
) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_admin() then
    raise exception 'Acesso restrito ao professor';
  end if;
  if p_role not in ('student', 'admin') then
    raise exception 'Função inválida';
  end if;
  if p_user_id = auth.uid() and p_role <> 'admin' then
    raise exception 'Você não pode remover seu próprio acesso de administrador';
  end if;

  update public.profiles
  set full_name = nullif(trim(p_full_name), ''),
      email = lower(trim(p_email)),
      role = p_role
  where id = p_user_id;

  update auth.users
  set email = lower(trim(p_email)),
      raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
        || jsonb_build_object('full_name', nullif(trim(p_full_name), ''))
  where id = p_user_id;
end;
$$;
grant execute on function admin_update_profile(uuid, text, text, text) to authenticated;

create or replace function admin_delete_user(p_user_id uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_admin() then
    raise exception 'Acesso restrito ao professor';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'Você não pode excluir sua própria conta';
  end if;
  delete from auth.users where id = p_user_id;
end;
$$;
grant execute on function admin_delete_user(uuid) to authenticated;

create or replace function validate_certificate(cert_code text)
returns table (student_name text, course text, issued_at date)
language sql security definer set search_path = public as $$
  select c.student_name, c.course, c.issued_at from certificates c
  where upper(c.code) = upper(cert_code);
$$;
grant execute on function validate_certificate(text) to anon, authenticated;

-- API grants: RLS below still decides which rows each role can read or change.
grant usage on schema public to anon, authenticated;
grant select on public.courses to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, email, role) on public.profiles to authenticated;
grant all on public.enrollments to authenticated;
grant all on public.steps to authenticated;
grant all on public.step_content to authenticated;
grant all on public.student_steps to authenticated;
grant all on public.step_answers to authenticated;
grant all on public.certificates to authenticated;

-- ============ Security (RLS) ============
alter table courses enable row level security;
alter table profiles enable row level security;
alter table enrollments enable row level security;
alter table steps enable row level security;
alter table step_content enable row level security;
alter table student_steps enable row level security;
alter table step_answers enable row level security;
alter table certificates enable row level security;

-- Anyone can list courses. Everything else is restricted to the owner or the teacher (admin).
drop policy if exists "read courses" on courses;
create policy "read courses" on courses for select using (true);
drop policy if exists "admin manages courses" on courses;
create policy "admin manages courses" on courses for all using (is_admin()) with check (is_admin());

drop policy if exists "read own profile" on profiles;
create policy "read own profile" on profiles for select using (id = auth.uid() or is_admin());
drop policy if exists "admin updates profiles" on profiles;
create policy "admin updates profiles" on profiles for update using (is_admin()) with check (is_admin());

drop policy if exists "read own enrollments" on enrollments;
create policy "read own enrollments" on enrollments for select using (user_id = auth.uid() or is_admin());
drop policy if exists "admin manages enrollments" on enrollments;
create policy "admin manages enrollments" on enrollments for all using (is_admin()) with check (is_admin());

-- Step titles and points are visible for the courses the student has.
drop policy if exists "read steps of own courses" on steps;
create policy "read steps of own courses" on steps for select using (
  is_admin() or exists (select 1 from enrollments e where e.user_id = auth.uid() and e.course = steps.course));
drop policy if exists "admin manages steps" on steps;
create policy "admin manages steps" on steps for all using (is_admin()) with check (is_admin());

-- Step content is only readable once the teacher unlocked that step for the student.
drop policy if exists "read unlocked step content" on step_content;
create policy "read unlocked step content" on step_content for select using (
  is_admin() or exists (select 1 from student_steps s
    where s.user_id = auth.uid() and s.step_id = step_content.step_id and s.unlocked));
drop policy if exists "admin manages step content" on step_content;
create policy "admin manages step content" on step_content for all using (is_admin()) with check (is_admin());

drop policy if exists "read own student steps" on student_steps;
create policy "read own student steps" on student_steps for select using (user_id = auth.uid() or is_admin());
drop policy if exists "admin manages student steps" on student_steps;
create policy "admin manages student steps" on student_steps for all using (is_admin()) with check (is_admin());

drop policy if exists "read own answers" on step_answers;
create policy "read own answers" on step_answers for select using (user_id = auth.uid() or is_admin());
drop policy if exists "save own answers" on step_answers;
create policy "save own answers" on step_answers for insert with check (
  user_id = auth.uid() and exists (select 1 from student_steps s
    where s.user_id = auth.uid() and s.step_id = step_answers.step_id and s.unlocked and not s.completed));
drop policy if exists "update own answers" on step_answers;
create policy "update own answers" on step_answers for update
  using (user_id = auth.uid() and exists (select 1 from student_steps s
    where s.user_id = auth.uid() and s.step_id = step_answers.step_id and s.unlocked and not s.completed))
  with check (user_id = auth.uid());

-- Certificates have no public policy: they are checked only through validate_certificate().
drop policy if exists "admin manages certificates" on certificates;
create policy "admin manages certificates" on certificates for all using (is_admin()) with check (is_admin());
