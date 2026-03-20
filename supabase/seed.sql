-- ============================================
-- Creator OS — Seed Data v2.0
-- ============================================
-- Run AFTER schema.sql and after creating a user via Supabase Auth
-- Replace 'YOUR_USER_UUID' with the actual user UUID from auth.users
--
-- NOTE: The profiles row + workspace_members row are auto-created by triggers.
-- Only insert workspaces, clients, platforms, channels, posts, ideas, etc.

-- ── 1. Workspace ──
insert into workspaces (id, name, owner_id, plan_type) values
  ('w0000000-0000-0000-0000-000000000001', 'Demo Creator Studio', 'YOUR_USER_UUID', 'pro');

-- ── 2. Subscription ──
insert into subscriptions (workspace_id, plan_type, currency, status, ai_generations_limit, channels_limit, channels_used) values
  ('w0000000-0000-0000-0000-000000000001', 'pro', 'USD', 'active', 500, 20, 4);

-- ── 3. Client ──
insert into clients (id, workspace_id, name, niche, description, platforms_enabled, brand_voice, unique_angle, core_offer) values
  ('c0000000-0000-0000-0000-000000000001', 'w0000000-0000-0000-0000-000000000001',
   'Personal Brand', 'Social Media Growth',
   'Full-time creator focused on helping aspiring creators grow.',
   ARRAY['instagram', 'youtube', 'twitter'],
   'Direct, data-backed, slightly contrarian',
   'Growth-focused content backed by real data',
   'Creator Growth Masterclass ($997)');

-- ── 4. Client Platforms ──
insert into client_platforms (id, client_id, platform_type) values
  ('cp000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'instagram'),
  ('cp000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'youtube'),
  ('cp000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001', 'twitter');

-- ── 5. Competitor Channels ──
insert into competitor_channels (id, client_platform_id, platform, channel_name, followers, avg_views, engagement_rate, sync_status) values
  -- Instagram competitors
  ('ch000000-0000-0000-0000-000000000001', 'cp000000-0000-0000-0000-000000000001', 'instagram', '@growthguru', 250000, 45000, 4.2, 'synced'),
  ('ch000000-0000-0000-0000-000000000002', 'cp000000-0000-0000-0000-000000000001', 'instagram', '@reelqueen', 180000, 35000, 5.1, 'synced'),
  -- YouTube competitors
  ('ch000000-0000-0000-0000-000000000003', 'cp000000-0000-0000-0000-000000000002', 'youtube', 'ContentKing', 500000, 85000, 3.8, 'synced'),
  ('ch000000-0000-0000-0000-000000000004', 'cp000000-0000-0000-0000-000000000002', 'youtube', 'AlgoExpert', 320000, 55000, 4.5, 'synced');

-- ── 6. Competitor Posts ──
insert into competitor_posts (channel_id, platform, title, hook, views, likes, comments, shares, posted_at, engagement_score, is_outlier, format, cta_text) values
  -- @growthguru (avg views: 45K → outlier > 90K)
  ('ch000000-0000-0000-0000-000000000001', 'instagram', '', 'Stop posting at 9 AM. Here''s why your reach is dying.', 120000, 8500, 420, 1200, '2025-02-10', 4.05, true, 'reel', 'Link in bio'),
  ('ch000000-0000-0000-0000-000000000001', 'instagram', '', 'I grew 50K followers in 30 days. Here''s the exact playbook.', 95000, 6200, 380, 890, '2025-02-08', 2.99, true, 'carousel', 'Save this'),
  ('ch000000-0000-0000-0000-000000000001', 'instagram', '', '5 tools every creator needs in 2025', 42000, 2100, 150, 320, '2025-02-06', 1.03, false, 'carousel', 'Follow for more'),
  ('ch000000-0000-0000-0000-000000000001', 'instagram', '', 'Behind the scenes of my content workflow', 38000, 1800, 120, 210, '2025-02-04', 0.85, false, 'reel', ''),
  -- @reelqueen (avg views: 35K → outlier > 70K)
  ('ch000000-0000-0000-0000-000000000002', 'instagram', '', 'The hook formula that got me 10M views (steal it)', 89000, 5800, 340, 780, '2025-02-11', 3.84, true, 'reel', 'Save + share'),
  ('ch000000-0000-0000-0000-000000000002', 'instagram', '', 'Your captions are killing your reach. Fix this.', 72000, 4100, 280, 560, '2025-02-09', 2.74, true, 'reel', 'Comment YES'),
  ('ch000000-0000-0000-0000-000000000002', 'instagram', '', 'What I eat in a day as a creator', 31000, 1500, 90, 180, '2025-02-07', 0.98, false, 'reel', ''),
  -- ContentKing (avg views: 85K → outlier > 170K)
  ('ch000000-0000-0000-0000-000000000003', 'youtube', 'The algorithm changed again', 'The algorithm changed again. Here''s what nobody is talking about.', 340000, 12000, 890, 2100, '2025-02-12', 2.99, true, 'video', 'Subscribe'),
  ('ch000000-0000-0000-0000-000000000003', 'youtube', 'How I script my videos', 'I script every video in 30 minutes. Here''s the exact framework.', 180000, 7500, 450, 1100, '2025-02-09', 1.81, true, 'video', 'Join free class'),
  ('ch000000-0000-0000-0000-000000000003', 'youtube', 'Creator tools 2025', 'The 7 creator tools I can''t live without', 78000, 3200, 280, 540, '2025-02-05', 0.80, false, 'video', ''),
  -- AlgoExpert (avg views: 55K → outlier > 110K)
  ('ch000000-0000-0000-0000-000000000004', 'youtube', 'YouTube Shorts vs Reels', 'YouTube Shorts vs Instagram Reels in 2025: the data nobody shows', 125000, 5600, 410, 890, '2025-02-11', 2.16, true, 'short', 'Subscribe'),
  ('ch000000-0000-0000-0000-000000000004', 'youtube', 'Weekly upload tips', 'Why I upload every Tuesday at 2pm (and you should too)', 48000, 2100, 180, 320, '2025-02-08', 0.81, false, 'video', '');

-- ── 7. Ideas ──
insert into ideas (client_id, source_post_id, hook, angle, platform, pillar, status) values
  ('c0000000-0000-0000-0000-000000000001', null,
   'The real reason your posts flop at 9 AM (and when to post instead)', 'Data-backed contrarian',
   'instagram', 'Growth Hacks', 'idea'),
  ('c0000000-0000-0000-0000-000000000001', null,
   'My 30-day growth experiment: 0 to 10K followers', 'Personal challenge',
   'instagram', 'Growth Hacks', 'script'),
  ('c0000000-0000-0000-0000-000000000001', null,
   'Day in the life of a full-time creator', 'Authenticity + lifestyle',
   'youtube', 'Behind the Scenes', 'idea'),
  ('c0000000-0000-0000-0000-000000000001', null,
   '2025 algorithm update: 3 things that actually matter', 'Timely explainer',
   'youtube', 'Industry Trends', 'ready'),
  ('c0000000-0000-0000-0000-000000000001', null,
   'Why most creators quit in year 2 (and how to survive)', 'Emotional storytelling',
   'twitter', 'Behind the Scenes', 'idea');

-- ── 8. Content Items ──
insert into content_items (client_id, platform, hook, status, posting_date) values
  ('c0000000-0000-0000-0000-000000000001', 'instagram',
   'The secret to consistent content (it''s not what you think)', 'research', '2025-03-01'),
  ('c0000000-0000-0000-0000-000000000001', 'instagram',
   'My 30-day growth experiment: 0 to 10K followers', 'script', '2025-02-25'),
  ('c0000000-0000-0000-0000-000000000001', 'youtube',
   '2025 algorithm update: 3 things that actually matter', 'scheduled', '2025-02-27'),
  ('c0000000-0000-0000-0000-000000000001', 'youtube',
   'How I plan 30 days of content in 2 hours', 'published', '2025-02-20');

-- ── 9. Activity Logs ──
insert into activity_logs (workspace_id, user_name, action, entity_type, entity_name) values
  ('w0000000-0000-0000-0000-000000000001', 'You', 'created', 'client', 'Personal Brand'),
  ('w0000000-0000-0000-0000-000000000001', 'You', 'synced', 'channel', '@growthguru'),
  ('w0000000-0000-0000-0000-000000000001', 'You', 'detected', 'outlier', 'Stop posting at 9 AM'),
  ('w0000000-0000-0000-0000-000000000001', 'You', 'created', 'idea', 'The real reason your posts flop'),
  ('w0000000-0000-0000-0000-000000000001', 'You', 'moved', 'content', '2025 algorithm update → Scheduled');
