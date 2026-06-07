create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  full_name text,
  bio text,
  location text,
  portfolio_url text,
  avatar_url text,
  created_at timestamp default now()
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  problem_id text not null,
  language text not null,
  code text not null,
  status text not null,
  runtime_ms int,
  memory_kb int,
  created_at timestamp default now()
);

create table solved_problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  problem_id text not null,
  solved_at timestamp default now(),
  unique(user_id, problem_id)
);

create table user_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  activity_type text not null,
  problem_id text,
  message text,
  created_at timestamp default now()
);