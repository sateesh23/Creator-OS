-- ============================================
-- Creator OS — Admin Monitoring Tables
-- Run AFTER schema.sql
-- ============================================

-- ═══════════════════════════════════════════
-- 1. ADMIN USERS (super admin access control)
-- ═══════════════════════════════════════════
create table if not exists admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'super_admin' check (role in ('super_admin')),
  created_at timestamptz default now()
);

alter table admin_users enable row level security;
create policy "Only self access" on admin_users
  for select using (id = auth.uid());

-- ═══════════════════════════════════════════
-- 2. SOCIAL ACCOUNTS (platform connections)
-- ═══════════════════════════════════════════
create table if not exists social_accounts (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  platform text not null,
  platform_user_id text default '',
  username text default '',
  display_name text default '',
  avatar_url text default '',
  bio text default '',
  followers integer default 0,
  following integer default 0,
  posts_count integer default 0,
  engagement_rate real default 0,
  access_token text default '',     -- stored encrypted
  refresh_token text default '',    -- stored encrypted
  token_expires_at timestamptz,
  is_connected boolean default false,
  last_synced timestamptz,
  sync_status text default 'pending' check (sync_status in ('synced', 'syncing', 'failed', 'pending')),
  created_at timestamptz default now()
);

alter table social_accounts enable row level security;
create policy "Members can access social accounts" on social_accounts
  for all using (
    workspace_id in (select user_workspace_ids())
  );

create index idx_social_accounts_workspace on social_accounts(workspace_id);
create index idx_social_accounts_platform on social_accounts(platform);

-- ═══════════════════════════════════════════
-- 3. API KEYS MONITOR
-- ═══════════════════════════════════════════
create table if not exists api_keys_monitor (
  id uuid primary key default uuid_generate_v4(),
  service_name text not null,
  key_name text not null,
  status text not null default 'unknown' check (status in ('active', 'expired', 'error', 'unknown')),
  last_checked timestamptz,
  error_message text default '',
  expires_at timestamptz,
  created_at timestamptz default now()
);

alter table api_keys_monitor enable row level security;
create policy "Admin only" on api_keys_monitor
  for select using (
    auth.uid() in (select id from admin_users)
  );

-- ═══════════════════════════════════════════
-- 4. PLATFORM TOKENS MONITOR
-- ═══════════════════════════════════════════
create table if not exists platform_tokens_monitor (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid references workspaces(id) on delete cascade,
  platform text not null,
  token_expires_at timestamptz,
  status text default 'active' check (status in ('active', 'expiring_soon', 'expired', 'refresh_failed')),
  last_refresh_attempt timestamptz,
  error_message text default '',
  created_at timestamptz default now()
);

alter table platform_tokens_monitor enable row level security;
create policy "Admin only" on platform_tokens_monitor
  for select using (
    auth.uid() in (select id from admin_users)
  );

-- ═══════════════════════════════════════════
-- 5. PLATFORM HEALTH LOGS
-- ═══════════════════════════════════════════
create table if not exists platform_health_logs (
  id uuid primary key default uuid_generate_v4(),
  platform text not null,
  workspace_id uuid references workspaces(id) on delete set null,
  status text not null default 'unknown' check (status in ('healthy', 'degraded', 'down', 'unknown')),
  response_time_ms integer default 0,
  error_message text default '',
  checked_at timestamptz default now()
);

alter table platform_health_logs enable row level security;
create policy "Admin only" on platform_health_logs
  for select using (
    auth.uid() in (select id from admin_users)
  );

create index idx_health_logs_checked on platform_health_logs(checked_at desc);

-- ═══════════════════════════════════════════
-- 6. SYSTEM ERROR LOGS
-- ═══════════════════════════════════════════
create table if not exists system_error_logs (
  id uuid primary key default uuid_generate_v4(),
  type text not null check (type in ('frontend_error', 'backend_error', 'api_error', 'database_error', 'auth_error')),
  source text default '',
  message text not null,
  stack_trace text default '',
  workspace_id uuid references workspaces(id) on delete set null,
  created_at timestamptz default now()
);

alter table system_error_logs enable row level security;
create policy "Admin only" on system_error_logs
  for select using (
    auth.uid() in (select id from admin_users)
  );

create index idx_error_logs_created on system_error_logs(created_at desc);
create index idx_error_logs_type on system_error_logs(type);

-- ═══════════════════════════════════════════
-- 7. RATE LIMIT LOGS
-- ═══════════════════════════════════════════
create table if not exists rate_limit_logs (
  id uuid primary key default uuid_generate_v4(),
  service text not null,
  quota_limit integer default 0,
  quota_used integer default 0,
  reset_time timestamptz,
  status text default 'ok' check (status in ('ok', 'warning', 'exceeded')),
  created_at timestamptz default now()
);

alter table rate_limit_logs enable row level security;
create policy "Admin only" on rate_limit_logs
  for select using (
    auth.uid() in (select id from admin_users)
  );

-- ═══════════════════════════════════════════
-- 8. AI USAGE LOGS
-- ═══════════════════════════════════════════
create table if not exists ai_usage_logs (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid references workspaces(id) on delete set null,
  model text default 'gpt-4',
  tokens_used integer default 0,
  feature text default '',
  created_at timestamptz default now()
);

alter table ai_usage_logs enable row level security;
create policy "Admin only" on ai_usage_logs
  for select using (
    auth.uid() in (select id from admin_users)
  );

create index idx_ai_usage_created on ai_usage_logs(created_at desc);

-- ═══════════════════════════════════════════
-- 9. WEBHOOK LOGS
-- ═══════════════════════════════════════════
create table if not exists webhook_logs (
  id uuid primary key default uuid_generate_v4(),
  service text not null,
  endpoint text default '',
  payload jsonb default '{}',
  status text default 'received' check (status in ('received', 'processed', 'failed', 'retrying')),
  error_message text default '',
  received_at timestamptz default now()
);

alter table webhook_logs enable row level security;
create policy "Admin only" on webhook_logs
  for select using (
    auth.uid() in (select id from admin_users)
  );

create index idx_webhook_logs_received on webhook_logs(received_at desc);
create index idx_webhook_logs_status on webhook_logs(status);
