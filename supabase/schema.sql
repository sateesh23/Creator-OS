-- ============================================
-- Creator OS — Supabase Database Schema v2.0
-- Complete backend for multi-client competitor intelligence
-- ============================================

-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for text search

-- ═══════════════════════════════════════════
-- 1. USER PROFILES (extends auth.users)
-- ═══════════════════════════════════════════
create table profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text default '',
  phone_number text default '',
  bio text default '',
  twitter_url text default '',
  linkedin_url text default '',
  website_url text default '',
  created_at timestamptz default now()
);

alter table profiles enable row level security;
create policy "Users can read own profile" on profiles for select using (auth.uid() = user_id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = user_id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (user_id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.raw_user_meta_data->>'avatar_url', ''));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ═══════════════════════════════════════════
-- 2. WORKSPACES
-- ═══════════════════════════════════════════
create table workspaces (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan_type text not null default 'starter' check (plan_type in ('starter', 'pro', 'agency')),
  created_at timestamptz default now()
);

alter table workspaces enable row level security;

-- ═══════════════════════════════════════════
-- 3. WORKSPACE MEMBERS (team access)
-- ═══════════════════════════════════════════
create table workspace_members (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member', 'viewer')),
  created_at timestamptz default now(),
  unique (workspace_id, user_id)
);

alter table workspace_members enable row level security;

-- Helper: get workspaces the current user belongs to
create or replace function user_workspace_ids()
returns setof uuid as $$
  select workspace_id from workspace_members where user_id = auth.uid()
$$ language sql security definer stable;

-- RLS for workspaces: users see workspaces they belong to
create policy "Members can view workspace" on workspaces
  for select using (id in (select user_workspace_ids()));
create policy "Owner can manage workspace" on workspaces
  for all using (owner_id = auth.uid());

-- RLS for members
create policy "Members can view members" on workspace_members
  for select using (workspace_id in (select user_workspace_ids()));
create policy "Owner can manage members" on workspace_members
  for all using (
    workspace_id in (select id from workspaces where owner_id = auth.uid())
  );

-- Auto-add owner as member on workspace creation
create or replace function handle_new_workspace()
returns trigger as $$
begin
  insert into workspace_members (workspace_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_workspace_created
  after insert on workspaces
  for each row execute function handle_new_workspace();

-- ═══════════════════════════════════════════
-- 4. SUBSCRIPTIONS (Stripe)
-- ═══════════════════════════════════════════
create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid unique not null references workspaces(id) on delete cascade,
  stripe_customer_id text default '',
  stripe_subscription_id text default '',
  plan_type text not null default 'starter' check (plan_type in ('starter', 'pro', 'agency')),
  currency text not null default 'USD',
  status text not null default 'active' check (status in ('active', 'trialing', 'canceled', 'past_due', 'incomplete')),
  current_period_end timestamptz,
  ai_generations_used integer default 0,
  ai_generations_limit integer default 100,
  channels_used integer default 0,
  channels_limit integer default 5,
  created_at timestamptz default now()
);

alter table subscriptions enable row level security;
create policy "Members can view subscription" on subscriptions
  for select using (workspace_id in (select user_workspace_ids()));
create policy "Owner can manage subscription" on subscriptions
  for all using (
    workspace_id in (select id from workspaces where owner_id = auth.uid())
  );

-- ═══════════════════════════════════════════
-- 5. CLIENTS (brands/accounts managed per workspace)
-- ═══════════════════════════════════════════
create table clients (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  niche text default '',
  description text default '',
  target_audience jsonb default '{}',
  goals jsonb default '{}',
  platforms_enabled text[] default '{}',
  brand_voice text default '',
  unique_angle text default '',
  core_offer text default '',
  mission text default '',
  created_at timestamptz default now()
);

alter table clients enable row level security;
create policy "Members can view clients" on clients
  for select using (workspace_id in (select user_workspace_ids()));
create policy "Members can manage clients" on clients
  for all using (workspace_id in (select user_workspace_ids()));

-- ═══════════════════════════════════════════
-- 6. CLIENT PLATFORMS (per-client platform config)
-- ═══════════════════════════════════════════
create table client_platforms (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references clients(id) on delete cascade,
  platform_type text not null check (platform_type in ('youtube', 'instagram', 'tiktok', 'twitter', 'linkedin')),
  connected_account_id text,
  enabled boolean default true,
  created_at timestamptz default now(),
  unique (client_id, platform_type)
);

alter table client_platforms enable row level security;
create policy "Members can manage client platforms" on client_platforms
  for all using (
    client_id in (select id from clients where workspace_id in (select user_workspace_ids()))
  );

-- ═══════════════════════════════════════════
-- 7. COMPETITOR CHANNELS
-- ═══════════════════════════════════════════
create table competitor_channels (
  id uuid primary key default uuid_generate_v4(),
  client_platform_id uuid not null references client_platforms(id) on delete cascade,
  platform text not null,
  platform_channel_id text default '',
  channel_name text not null,
  avatar_url text default '',
  followers integer default 0,
  avg_views integer default 0,
  engagement_rate real default 0,
  last_synced_at timestamptz,
  sync_status text default 'pending' check (sync_status in ('pending', 'syncing', 'synced', 'failed')),
  created_at timestamptz default now()
);

alter table competitor_channels enable row level security;
create policy "Members can manage competitor channels" on competitor_channels
  for all using (
    client_platform_id in (
      select cp.id from client_platforms cp
      join clients c on cp.client_id = c.id
      where c.workspace_id in (select user_workspace_ids())
    )
  );

-- ═══════════════════════════════════════════
-- 8. COMPETITOR POSTS (the most important table)
-- ═══════════════════════════════════════════
create table competitor_posts (
  id uuid primary key default uuid_generate_v4(),
  channel_id uuid not null references competitor_channels(id) on delete cascade,
  platform text not null,
  platform_post_id text default '',
  title text default '',
  caption text default '',
  transcript text default '',
  thumbnail_url text default '',
  video_url text default '',
  views integer default 0,
  likes integer default 0,
  comments integer default 0,
  shares integer default 0,
  posted_at timestamptz,
  engagement_score real default 0,
  is_outlier boolean default false,
  hook text default '',
  format text default 'video',
  cta_text text default '',
  pillar_tag text default '',
  notes text default '',
  saved_for_recreate boolean default false,
  created_at timestamptz default now()
);

alter table competitor_posts enable row level security;
create policy "Members can view competitor posts" on competitor_posts
  for all using (
    channel_id in (
      select cc.id from competitor_channels cc
      join client_platforms cp on cc.client_platform_id = cp.id
      join clients c on cp.client_id = c.id
      where c.workspace_id in (select user_workspace_ids())
    )
  );

-- ═══════════════════════════════════════════
-- 9. IDEAS
-- ═══════════════════════════════════════════
create table ideas (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references clients(id) on delete cascade,
  source_post_id uuid references competitor_posts(id) on delete set null,
  hook text not null,
  angle text default '',
  emotional_trigger text default '',
  target_audience text default '',
  platform text not null,
  pillar text default '',
  format text default '',
  predicted_score real default 0,
  status text not null default 'idea' check (status in ('idea', 'script', 'ready')),
  created_at timestamptz default now()
);

alter table ideas enable row level security;
create policy "Members can manage ideas" on ideas
  for all using (
    client_id in (select id from clients where workspace_id in (select user_workspace_ids()))
  );

-- ═══════════════════════════════════════════
-- 10. IDEA VERSIONS (per-platform variants)
-- ═══════════════════════════════════════════
create table idea_versions (
  id uuid primary key default uuid_generate_v4(),
  idea_id uuid not null references ideas(id) on delete cascade,
  platform text not null,
  hook text default '',
  script text default '',
  caption text default '',
  thumbnail_url text default '',
  status text default 'draft' check (status in ('draft', 'ready')),
  created_at timestamptz default now()
);

alter table idea_versions enable row level security;
create policy "Members can manage idea versions" on idea_versions
  for all using (
    idea_id in (
      select i.id from ideas i
      join clients c on i.client_id = c.id
      where c.workspace_id in (select user_workspace_ids())
    )
  );

-- ═══════════════════════════════════════════
-- 11. CONTENT ITEMS (studio pipeline)
-- ═══════════════════════════════════════════
create table content_items (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references clients(id) on delete cascade,
  idea_id uuid references ideas(id) on delete set null,
  platform text not null,
  hook text not null,
  script text default '',
  caption text default '',
  cta text default '',
  hashtags text default '',
  thumbnail_url text default '',
  thumbnail_notes text default '',
  asset_url text default '',
  duration text default '',
  posting_date date,
  status text not null default 'research' check (status in ('research', 'script', 'thumbnail', 'ready', 'scheduled', 'published')),
  assigned_to uuid references auth.users(id) on delete set null,
  notes text default '',
  created_at timestamptz default now()
);

alter table content_items enable row level security;
create policy "Members can manage content items" on content_items
  for all using (
    client_id in (select id from clients where workspace_id in (select user_workspace_ids()))
  );

-- ═══════════════════════════════════════════
-- 12. AI INSIGHTS
-- ═══════════════════════════════════════════
create table ai_insights (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references clients(id) on delete cascade,
  insight_type text not null check (insight_type in ('pattern', 'weekly_report', 'idea_generation', 'hook_analysis', 'performance_summary')),
  data jsonb not null default '{}',
  created_at timestamptz default now()
);

alter table ai_insights enable row level security;
create policy "Members can manage insights" on ai_insights
  for all using (
    client_id in (select id from clients where workspace_id in (select user_workspace_ids()))
  );

-- ═══════════════════════════════════════════
-- 13. THUMBNAILS (AI-generated images)
-- ═══════════════════════════════════════════
create table thumbnails (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references clients(id) on delete cascade,
  content_id uuid references content_items(id) on delete set null,
  platform text default '',
  image_url text not null,
  prompt_used text default '',
  model_used text default 'dall-e-3',
  created_at timestamptz default now()
);

alter table thumbnails enable row level security;
create policy "Members can manage thumbnails" on thumbnails
  for all using (
    client_id in (select id from clients where workspace_id in (select user_workspace_ids()))
  );

-- ═══════════════════════════════════════════
-- 14. ACTIVITY LOG
-- ═══════════════════════════════════════════
create table activity_logs (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  user_name text default '',
  action text not null,
  entity_type text not null,
  entity_id uuid,
  entity_name text default '',
  created_at timestamptz default now()
);

alter table activity_logs enable row level security;
create policy "Members can view activity" on activity_logs
  for select using (workspace_id in (select user_workspace_ids()));
create policy "Members can insert activity" on activity_logs
  for insert with check (workspace_id in (select user_workspace_ids()));

-- ═══════════════════════════════════════════
-- FUNCTIONS
-- ═══════════════════════════════════════════

-- Calculate engagement score for a post
create or replace function calculate_engagement_score(
  p_likes integer,
  p_comments integer,
  p_shares integer,
  p_followers integer
) returns real as $$
begin
  if p_followers = 0 then return 0; end if;
  return round(((p_likes + p_comments + p_shares)::real / p_followers) * 100, 2);
end;
$$ language plpgsql immutable;

-- Detect outliers for a channel (views > 2x avg)
create or replace function detect_outliers(p_channel_id uuid)
returns void as $$
declare
  v_avg_views integer;
begin
  select coalesce(avg(views), 0)::integer into v_avg_views
  from competitor_posts where channel_id = p_channel_id;

  -- Update avg_views on channel
  update competitor_channels set avg_views = v_avg_views where id = p_channel_id;

  -- Mark outliers
  update competitor_posts
  set is_outlier = (views > v_avg_views * 2)
  where channel_id = p_channel_id;
end;
$$ language plpgsql security definer;

-- Recalculate channel engagement rate
create or replace function update_channel_stats(p_channel_id uuid)
returns void as $$
declare
  v_avg_eng real;
  v_avg_views integer;
begin
  select
    coalesce(avg(engagement_score), 0),
    coalesce(avg(views), 0)::integer
  into v_avg_eng, v_avg_views
  from competitor_posts where channel_id = p_channel_id;

  update competitor_channels
  set engagement_rate = round(v_avg_eng, 2),
      avg_views = v_avg_views,
      last_synced_at = now(),
      sync_status = 'synced'
  where id = p_channel_id;
end;
$$ language plpgsql security definer;

-- ═══════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════
create index idx_profiles_user on profiles(user_id);
create index idx_workspace_members_user on workspace_members(user_id);
create index idx_workspace_members_workspace on workspace_members(workspace_id);
create index idx_subscriptions_workspace on subscriptions(workspace_id);
create index idx_clients_workspace on clients(workspace_id);
create index idx_client_platforms_client on client_platforms(client_id);
create index idx_competitor_channels_platform on competitor_channels(client_platform_id);
create index idx_competitor_posts_channel on competitor_posts(channel_id);
create index idx_competitor_posts_outlier on competitor_posts(is_outlier) where is_outlier = true;
create index idx_competitor_posts_posted_at on competitor_posts(posted_at desc);
create index idx_ideas_client on ideas(client_id);
create index idx_idea_versions_idea on idea_versions(idea_id);
create index idx_content_items_client on content_items(client_id);
create index idx_content_items_status on content_items(status);
create index idx_content_items_date on content_items(posting_date);
create index idx_ai_insights_client on ai_insights(client_id);
create index idx_thumbnails_client on thumbnails(client_id);
create index idx_activity_logs_workspace on activity_logs(workspace_id);
create index idx_activity_logs_created on activity_logs(created_at desc);

-- ═══════════════════════════════════════════
-- STORAGE BUCKETS
-- ═══════════════════════════════════════════
-- Run these via Supabase dashboard or API:
-- insert into storage.buckets (id, name, public) values ('thumbnails', 'thumbnails', true);
-- insert into storage.buckets (id, name, public) values ('assets', 'assets', false);
-- Add Calendar Integration fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS calendar_embed_url text DEFAULT '',
ADD COLUMN IF NOT EXISTS calendar_api_key text DEFAULT '';

-- Add to admin_migration.sql as well so seed works properly next time
