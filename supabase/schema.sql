-- 模界 ModelHub · Supabase 云端实时聊天与「国模之光」评分数据库脚本
-- 使用方式：在 Supabase SQL Editor 中粘贴执行，并在 Authentication -> Providers 开启 GitHub 与 Google

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'general',
  user_id uuid references auth.users(id) on delete set null,
  user_name text not null,
  user_avatar text,
  user_provider text not null default 'github',
  content text not null,
  reply_to jsonb,
  model_card jsonb,
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.cn_ratings (
  id uuid primary key default gen_random_uuid(),
  model_id text not null,
  vendor_key text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null,
  user_provider text not null default 'github',
  score int not null check (score >= 1 and score <= 5),
  tags text[] not null default '{}',
  comment text not null default '',
  updated_at timestamptz not null default now(),
  unique(model_id, user_id)
);

alter table public.chat_messages enable row level security;
alter table public.cn_ratings enable row level security;

create policy "Anyone can read chat messages" on public.chat_messages for select using (true);
create policy "Auth users can post chat messages" on public.chat_messages for insert to authenticated with check (auth.uid() = user_id);
create policy "Auth users can update reactions" on public.chat_messages for update to authenticated using (true) with check (true);
create policy "Users can delete own chat messages" on public.chat_messages for delete to authenticated using (auth.uid() = user_id);

create policy "Anyone can read cn ratings" on public.cn_ratings for select using (true);
create policy "Auth users can insert own rating" on public.cn_ratings for insert to authenticated with check (auth.uid() = user_id);
create policy "Auth users can update own rating" on public.cn_ratings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Auth users can delete own rating" on public.cn_ratings for delete to authenticated using (auth.uid() = user_id);

alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.cn_ratings;
