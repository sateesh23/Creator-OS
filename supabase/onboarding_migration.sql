-- ============================================
-- Creator OS — Onboarding Schema Extension
-- Run AFTER schema.sql
-- ============================================

-- Add onboarding columns to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarded boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS niche text DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS target_audience text DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS pain_points text[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS goals text[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_voice text DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS unique_angle text DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS core_offer text DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS selected_platforms text[] DEFAULT '{}';
