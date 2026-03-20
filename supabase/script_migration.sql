-- Add script formatting columns for platform-specific calendar scheduling
ALTER TABLE public.content_items 
ADD COLUMN IF NOT EXISTS script_format text DEFAULT '',
ADD COLUMN IF NOT EXISTS script_content jsonb DEFAULT '{}';
