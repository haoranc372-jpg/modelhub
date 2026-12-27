-- 模界 ModelHub · Supabase 云端实时聊天与「国模之光」评分数据库脚本（已部署至 znmcgdtxwlgnyaorpyff）
-- 如需启用真实 OAuth 登录，请在 Supabase Dashboard -> Authentication -> Providers 中填入 GitHub / Google Client ID & Secret

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'general' check (char_length(channel) <= 40),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null check (char_length(user_name) <= 40),
  user_avatar text default '',
  user_provider text not null default 'github' check (user_provider in ('github', 'google')),
  content text not null default '' check (char_length(content) <= 2000),
  reply_to jsonb,
  model_card jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_channel_created on public.chat_messages(channel, created_at desc);

create table if not exists public.chat_reactions (
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (char_length(emoji) <= 12),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create index if not exists idx_chat_reactions_message on public.chat_reactions(message_id);

create table if not exists public.cn_ratings (
  id uuid primary key default gen_random_uuid(),
  model_id text not null check (char_length(model_id) <= 120),
  vendor_key text not null check (char_length(vendor_key) <= 40),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null check (char_length(user_name) <= 40),
  user_provider text not null default 'github' check (user_provider in ('github', 'google')),
  score int not null check (score >= 1 and score <= 5),
  tags text[] not null default '{}',
  comment text not null default '' check (char_length(comment) <= 200),
  updated_at timestamptz not null default now(),
  unique(model_id, user_id)
);

create index if not exists idx_cn_ratings_model on public.cn_ratings(model_id);
create index if not exists idx_cn_ratings_vendor on public.cn_ratings(vendor_key);

grant usage on schema public to anon, authenticated;
grant select on public.chat_messages, public.chat_reactions, public.cn_ratings to anon, authenticated;
grant insert, update, delete on public.chat_messages, public.cn_ratings to authenticated;
grant insert, delete on public.chat_reactions to authenticated;

alter table public.chat_messages enable row level security;
alter table public.chat_reactions enable row level security;
alter table public.cn_ratings enable row level security;

create policy "Anyone can read chat messages" on public.chat_messages for select using (true);
create policy "Users insert own chat messages" on public.chat_messages for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own chat messages" on public.chat_messages for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own chat messages" on public.chat_messages for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Anyone can read chat reactions" on public.chat_reactions for select using (true);
create policy "Users insert own reaction" on public.chat_reactions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users delete own reaction" on public.chat_reactions for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Anyone can read cn ratings" on public.cn_ratings for select using (true);
create policy "Users insert own rating" on public.cn_ratings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own rating" on public.cn_ratings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own rating" on public.cn_ratings for delete to authenticated using ((select auth.uid()) = user_id);

alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.chat_reactions;
alter publication supabase_realtime add table public.cn_ratings;
