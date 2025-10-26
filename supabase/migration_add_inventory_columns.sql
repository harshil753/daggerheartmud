-- Add missing columns to character_inventory table
-- Run this after the main setup script

-- Add item_name column for direct item storage
ALTER TABLE character_inventory 
ADD COLUMN IF NOT EXISTS item_name TEXT;

-- Add item_type column for item categorization
ALTER TABLE character_inventory 
ADD COLUMN IF NOT EXISTS item_type TEXT;

-- Add description column for item details
ALTER TABLE character_inventory 
ADD COLUMN IF NOT EXISTS description TEXT;

-- Add comments for clarity
COMMENT ON COLUMN character_inventory.item_name IS 'Name of the item (for direct storage without items table)';
COMMENT ON COLUMN character_inventory.item_type IS 'Type/category of the item (Weapon, Armor, Tool, etc.)';
COMMENT ON COLUMN character_inventory.description IS 'Description of the item';
