-- 1. Add new columns to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS phone_number text default '',
ADD COLUMN IF NOT EXISTS twitter_url text default '',
ADD COLUMN IF NOT EXISTS linkedin_url text default '',
ADD COLUMN IF NOT EXISTS website_url text default '',
ADD COLUMN IF NOT EXISTS bio text default '';

-- 2. Add mission column to clients
ALTER TABLE clients
ADD COLUMN IF NOT EXISTS mission text default '';

-- 3. Add saved_for_recreate column to competitor_posts
ALTER TABLE competitor_posts
ADD COLUMN IF NOT EXISTS saved_for_recreate boolean default false;
