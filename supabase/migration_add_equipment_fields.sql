-- Add equipment fields to characters table
-- Run this after the main setup script

-- Add primary_weapon column for storing weapon name
ALTER TABLE characters 
ADD COLUMN IF NOT EXISTS primary_weapon TEXT;

-- Add armor column for storing armor name
ALTER TABLE characters 
ADD COLUMN IF NOT EXISTS armor TEXT;

-- Add accessories column for storing accessory list
ALTER TABLE characters 
ADD COLUMN IF NOT EXISTS accessories TEXT;

-- Add comments for clarity
COMMENT ON COLUMN characters.primary_weapon IS 'Name of the primary weapon';
COMMENT ON COLUMN characters.armor IS 'Name of the armor';
COMMENT ON COLUMN characters.accessories IS 'Comma-separated list of accessories';
