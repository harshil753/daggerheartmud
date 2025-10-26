-- Add domains and experiences columns to characters table
-- Run this after the main setup script

-- Add domains column (JSONB array of domain names)
ALTER TABLE characters 
ADD COLUMN IF NOT EXISTS domains JSONB DEFAULT '[]'::jsonb;

-- Add experiences column (JSONB array of experience objects with name and modifier)
ALTER TABLE characters 
ADD COLUMN IF NOT EXISTS experiences JSONB DEFAULT '[]'::jsonb;

-- Add comments for clarity
COMMENT ON COLUMN characters.domains IS 'Array of domain card names the character has access to';
COMMENT ON COLUMN characters.experiences IS 'Array of experience objects with name and modifier values';
