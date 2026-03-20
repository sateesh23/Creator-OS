-- Add Calendar Integration fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS calendar_embed_url text DEFAULT '',
ADD COLUMN IF NOT EXISTS calendar_api_key text DEFAULT '';

-- Add to admin_migration.sql as well so seed works properly next time
