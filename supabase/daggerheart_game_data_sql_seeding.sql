-- Daggerheart Game Data SQL Seeding Script
-- This script seeds all core game data for Daggerheart MUD
-- Run this AFTER 01_setup.sql and 02_policies.sql

-- ============================================================================
-- ANCESTRIES TABLE
-- ============================================================================
DROP TABLE IF EXISTS ancestries CASCADE;
CREATE TABLE ancestries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    traits JSONB, -- Starting trait bonuses
    features JSONB, -- Ancestry-specific features
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- COMMUNITIES TABLE
-- ============================================================================
DROP TABLE IF EXISTS communities CASCADE;
CREATE TABLE communities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    starting_equipment JSONB, -- Starting equipment for this community
    features JSONB, -- Community-specific features
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- CLASSES TABLE
-- ============================================================================
DROP TABLE IF EXISTS classes CASCADE;
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    starting_hit_points INTEGER NOT NULL,
    starting_stress INTEGER NOT NULL,
    starting_equipment JSONB, -- Starting equipment for this class
    features JSONB, -- Class-specific features
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- SUBCLASSES TABLE
-- ============================================================================
DROP TABLE IF EXISTS subclasses CASCADE;
CREATE TABLE subclasses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    level_requirement INTEGER DEFAULT 1,
    features JSONB, -- Subclass-specific features
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(class_id, name)
);

-- ============================================================================
-- DOMAINS TABLE
-- ============================================================================
DROP TABLE IF EXISTS domains CASCADE;
CREATE TABLE domains (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    domain_type TEXT NOT NULL, -- 'hope' or 'fear'
    level_requirement INTEGER DEFAULT 1,
    effects JSONB, -- Domain effects and abilities
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- EXPERIENCES TABLE
-- ============================================================================
DROP TABLE IF EXISTS experiences CASCADE;
CREATE TABLE experiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    experience_type TEXT NOT NULL, -- 'hope' or 'fear'
    level_requirement INTEGER DEFAULT 1,
    effects JSONB, -- Experience effects and abilities
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- ABILITIES TABLE
-- ============================================================================
DROP TABLE IF EXISTS abilities CASCADE;
CREATE TABLE abilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    ability_type TEXT NOT NULL, -- 'class', 'subclass', 'domain', 'experience'
    source_id UUID, -- References the source (class, subclass, domain, or experience)
    level_requirement INTEGER DEFAULT 1,
    effects JSONB, -- Ability effects and mechanics
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- SEED ANCESTRIES
-- ============================================================================
INSERT INTO ancestries (name, description, traits, features) VALUES
('Human', 'Adaptable and versatile, humans excel in any path they choose. They are most easily recognized by their dexterous hands, rounded ears, and bodies built for endurance.', 
 '{"agility": 0, "strength": 0, "finesse": 0, "instinct": 0, "presence": 0, "knowledge": 0}', 
 '{"high_stamina": "Gain an additional Stress slot at character creation", "adaptability": "When you fail a roll that utilized one of your Experiences, you can mark a Stress to reroll"}'),

('Elf', 'Graceful and long-lived, elves have an affinity for magic and nature. They are tall and lithe with pointed ears and an otherworldly beauty.',
 '{"agility": 1, "instinct": 1, "presence": 0, "knowledge": 0, "strength": 0, "finesse": 0}',
 '{"keen_senses": "Advantage on Instinct rolls to detect hidden things", "long_lived": "Live for centuries", "trance": "Need only 4 hours of meditation instead of sleep"}'),

('Dwarf', 'Sturdy and determined, dwarves are known for their craftsmanship and resilience. They are shorter than humans but broader and more muscular.',
 '{"strength": 1, "knowledge": 1, "presence": 0, "agility": 0, "finesse": 0, "instinct": 0}',
 '{"sturdy": "Resistance to physical damage", "craftsman": "Advantage on crafting rolls", "darkvision": "Can see in darkness up to 60 feet"}'),

('Halfling', 'Small but brave, halflings are known for their luck and courage. They are small humanoids with large hairy feet and prominent rounded ears.',
 '{"finesse": 1, "presence": 1, "agility": 0, "strength": 0, "instinct": 0, "knowledge": 0}',
 '{"luckbringer": "At the start of each session, everyone in your party gains a Hope", "brave": "Resistance to fear effects", "lucky": "Reroll one die per session"}'),

('Orc', 'Strong and fierce, orcs are natural warriors and leaders. They are humanoids most easily recognized by their square features and boar-like tusks.',
 '{"strength": 1, "presence": 1, "agility": 0, "finesse": 0, "instinct": 0, "knowledge": 0}',
 '{"sturdy": "When you have 1 Hit Point remaining, attacks against you have disadvantage", "intimidating": "Advantage on Presence rolls to intimidate", "relentless": "Can push through pain and exhaustion"}'),

('Faerie', 'Winged humanoid creatures with insectile features. These characteristics cover a broad spectrum from humanoid to insectoid.',
 '{"agility": 1, "instinct": 1, "presence": 0, "knowledge": 0, "strength": 0, "finesse": 0}',
 '{"luckbender": "Once per session, after you or a willing ally within Close range makes an action roll, you can spend 3 Hope to reroll the Duality Dice", "wings": "You can fly. While flying, you can mark a Stress after an adversary makes an attack against you to gain a +2 bonus to your Evasion against that attack"}'),

('Drakona', 'In the Halcyon Domain, Drakona are taller and more reptilian in both physicality and proportions. They lean forward as they move, using their tails to balance their weight.',
 '{"strength": 1, "instinct": 1, "presence": 0, "knowledge": 0, "agility": 0, "finesse": 0}',
 '{"draconic_heritage": "Resistance to one damage type of your choice", "tail_attack": "Can use your tail as a natural weapon", "scales": "Natural armor bonus"}'),

('Ribbet', 'Resemble anthropomorphic frogs with protruding eyes and webbed hands and feet. They have smooth (though sometimes warty) moist skin and eyes positioned on either side of their head.',
 '{"agility": 1, "finesse": 1, "presence": 0, "knowledge": 0, "strength": 0, "instinct": 0}',
 '{"amphibious": "You can breathe and move naturally underwater", "leap": "Can jump great distances", "sticky_fingers": "Advantage on climbing rolls"}'),

('Katari', 'Feline humanoids with keen senses and natural grace. They are known for their agility and hunting prowess.',
 '{"agility": 1, "finesse": 1, "presence": 0, "knowledge": 0, "strength": 0, "instinct": 0}',
 '{"keen_senses": "Advantage on Perception rolls", "claws": "Natural weapon attacks", "stealthy": "Advantage on stealth rolls"}'),

('Goblin', 'Small, cunning humanoids known for their resourcefulness and adaptability. They are often underestimated but possess great intelligence.',
 '{"finesse": 1, "knowledge": 1, "presence": 0, "agility": 0, "strength": 0, "instinct": 0}',
 '{"cunning": "Advantage on Intelligence-based rolls", "small": "Can fit through spaces half your size", "resourceful": "Can make use of almost anything"}'),

('Giant', 'Large, powerful humanoids known for their strength and endurance. They are often seen as protectors and guardians.',
 '{"strength": 1, "presence": 1, "agility": 0, "finesse": 0, "instinct": 0, "knowledge": 0}',
 '{"powerful_build": "Count as one size larger for carrying capacity", "intimidating_presence": "Advantage on Intimidation rolls", "hardy": "Resistance to physical damage"}'),

('Simiah', 'Primate-like humanoids known for their intelligence and dexterity. They are often scholars and craftspeople.',
 '{"knowledge": 1, "finesse": 1, "presence": 0, "agility": 0, "strength": 0, "instinct": 0}',
 '{"keen_mind": "Advantage on Knowledge rolls", "nimble": "Advantage on Dexterity-based rolls", "tool_use": "Proficiency with all tools"}'),

('Faun', 'Half-human, half-goat creatures known for their connection to nature and their musical abilities.',
 '{"instinct": 1, "presence": 1, "agility": 0, "finesse": 0, "strength": 0, "knowledge": 0}',
 '{"nature_bond": "Advantage on nature-related rolls", "musical": "Proficiency with musical instruments", "hooves": "Natural weapon attacks"}'),

('Clank', 'Autonomous robotic beings, remnants of a bygone age. Though they have many unique forms, none have sapience in the current age.',
 '{"knowledge": 1, "strength": 1, "presence": 0, "agility": 0, "finesse": 0, "instinct": 0}',
 '{"construct": "Immune to charm, fear, and sleep effects", "repair": "Can repair damage to yourself", "enhanced_senses": "Superior vision and hearing"}'),

('Firbolg', 'Large, gentle humanoids with a deep connection to nature. They are often druids and rangers.',
 '{"instinct": 1, "strength": 1, "presence": 0, "agility": 0, "finesse": 0, "knowledge": 0}',
 '{"nature_magic": "Can cast nature-based spells", "giant_kin": "Resistance to physical damage", "speak_with_beasts": "Can communicate with animals"}');

-- ============================================================================
-- SEED COMMUNITIES
-- ============================================================================
INSERT INTO communities (name, description, starting_equipment, features) VALUES
('Highborne', 'Noble and refined, the Highborne value tradition and social standing.',
 '{"armor": "Fine Clothing", "weapon": "Rapier", "item": "Signet Ring"}',
 '{"noble_bearing": "Advantage on social interactions with nobility", "education": "Bonus to Knowledge rolls"}'),

('Loreborne', 'Scholars and keepers of knowledge, the Loreborne seek to preserve and expand understanding.',
 '{"armor": "Scholar''s Robes", "weapon": "Quarterstaff", "item": "Book of Lore"}',
 '{"scholarly": "Advantage on Knowledge rolls", "lore_keeper": "Can recall obscure information"}'),

('Wildborne', 'Connected to nature and the wild, the Wildborne understand the natural world.',
 '{"armor": "Leather Armor", "weapon": "Shortbow", "item": "Survival Kit"}',
 '{"wild_sense": "Advantage on Instinct rolls in nature", "tracker": "Can follow tracks and trails"}'),

('Streetborne', 'Tough and resourceful, the Streetborne know how to survive in the urban environment.',
 '{"armor": "Leather Armor", "weapon": "Dagger", "item": "Thieves'' Tools"}',
 '{"street_smart": "Advantage on Finesse rolls in urban areas", "connections": "Know people in the underworld"}'),

('Faithborne', 'Devoted to higher powers, the Faithborne serve divine or spiritual forces.',
 '{"armor": "Robes", "weapon": "Mace", "item": "Holy Symbol"}',
 '{"divine_guidance": "Advantage on Instinct rolls for guidance", "blessed": "Resistance to fear and charm effects"}'),

('Warborne', 'Trained for battle, the Warborne are soldiers, mercenaries, and warriors.',
 '{"armor": "Chainmail", "weapon": "Longsword", "item": "Shield"}',
 '{"battle_tested": "Advantage on combat rolls", "tactical": "Bonus to initiative"}'),

('Craftborne', 'Skilled artisans and craftspeople, the Craftborne create and repair.',
 '{"armor": "Leather Apron", "weapon": "Hammer", "item": "Tool Kit"}',
 '{"craftsman": "Advantage on crafting rolls", "repair": "Can fix broken items"}'),

('Mystborne', 'Touched by magic, the Mystborne have an innate connection to the arcane.',
 '{"armor": "Robes", "weapon": "Wand", "item": "Arcane Focus"}',
 '{"magical_sense": "Can detect magical auras", "arcane_knowledge": "Bonus to magical research"}');

-- ============================================================================
-- SEED CLASSES
-- ============================================================================
INSERT INTO classes (name, description, starting_hit_points, starting_stress, starting_equipment, features) VALUES
('Warrior', 'Masters of combat, warriors excel in physical confrontation and protection. They combine Blade and Bone domains.',
 6, 0, '{"primary_weapon": "Longsword", "armor": "Chainmail", "secondary_weapon": "Shield"}',
 '{"combat_mastery": "Advantage on attack rolls", "armor_training": "Can wear any armor", "domains": ["Blade", "Bone"]}'),

('Wizard', 'Scholars of the arcane, wizards wield powerful magic through study and knowledge. They combine Grace and Codex domains.',
 4, 2, '{"primary_weapon": "Quarterstaff", "armor": "Robes", "item": "Spellbook"}',
 '{"spellcasting": "Can cast spells", "arcane_knowledge": "Advantage on magical research", "domains": ["Grace", "Codex"]}'),

('Rogue', 'Sneaky and resourceful, rogues excel at stealth, cunning, and precision. They combine Midnight and Grace domains.',
 4, 1, '{"primary_weapon": "Shortsword", "armor": "Leather Armor", "item": "Thieves'' Tools"}',
 '{"sneak_attack": "Bonus damage when attacking from stealth", "evasion": "Advantage on Evasion rolls", "domains": ["Midnight", "Grace"]}'),

('Guardian', 'Divine servants, guardians channel the power of their faith to heal and protect. They combine Splendor and Valor domains.',
 5, 1, '{"primary_weapon": "Mace", "armor": "Chainmail", "item": "Holy Symbol"}',
 '{"divine_magic": "Can cast divine spells", "healing": "Can heal others", "domains": ["Splendor", "Valor"]}'),

('Ranger', 'Guardians of the wild, rangers are skilled in both combat and nature. They combine Sage and Blade domains.',
 5, 1, '{"primary_weapon": "Longbow", "armor": "Leather Armor", "item": "Survival Kit"}',
 '{"wild_sense": "Advantage on nature-related rolls", "tracking": "Can follow tracks", "domains": ["Sage", "Blade"]}'),

('Bard', 'Entertainers and diplomats, bards use charm and magic to influence others. They combine Grace and Codex domains.',
 4, 2, '{"primary_weapon": "Rapier", "armor": "Leather Armor", "item": "Musical Instrument"}',
 '{"bardic_magic": "Can cast spells through performance", "charming": "Advantage on social rolls", "domains": ["Grace", "Codex"]}'),

('Seraph', 'Holy warriors, seraphs combine divine magic with martial prowess. They combine Splendor and Valor domains.',
 6, 1, '{"primary_weapon": "Longsword", "armor": "Chainmail", "item": "Holy Symbol"}',
 '{"divine_smite": "Can channel divine energy into attacks", "lay_on_hands": "Can heal with touch", "domains": ["Splendor", "Valor"]}'),

('Sorcerer', 'Born with magic, sorcerers wield raw arcane power through their bloodline. They combine Arcana and Codex domains.',
 4, 3, '{"primary_weapon": "Dagger", "armor": "Robes", "item": "Arcane Focus"}',
 '{"innate_magic": "Magic comes naturally", "metamagic": "Can modify spells", "domains": ["Arcana", "Codex"]}'),

('Warlock', 'Bound to otherworldly patrons, warlocks gain power through pacts. They combine Arcana and Midnight domains.',
 4, 2, '{"primary_weapon": "Dagger", "armor": "Leather Armor", "item": "Pact Blade"}',
 '{"pact_magic": "Magic from otherworldly patron", "eldritch_invocation": "Special abilities from patron", "domains": ["Arcana", "Midnight"]}'),

('Monk', 'Disciplined warriors, monks use their body and spirit as weapons. They combine Bone and Valor domains.',
 5, 2, '{"primary_weapon": "Unarmed Strike", "armor": "Robes", "item": "Monk''s Kit"}',
 '{"martial_arts": "Unarmed strikes are deadly", "ki": "Can use ki points for special abilities", "domains": ["Bone", "Valor"]}'),

('Barbarian', 'Fierce warriors, barbarians channel their rage into devastating attacks. They combine Blade and Bone domains.',
 7, 0, '{"primary_weapon": "Greatsword", "armor": "Leather Armor", "item": "Javelin"}',
 '{"rage": "Enter rage for combat bonuses", "unarmored_defense": "High AC without armor", "domains": ["Blade", "Bone"]}'),

('Druid', 'Guardians of nature, druids wield the power of the natural world. They combine Arcana and Sage domains.',
 5, 2, '{"primary_weapon": "Quarterstaff", "armor": "Leather Armor", "item": "Druid''s Kit"}',
 '{"wild_shape": "Can transform into animals", "nature_magic": "Spells from nature", "domains": ["Arcana", "Sage"]}');

-- ============================================================================
-- SEED SUBCLASSES
-- ============================================================================
INSERT INTO subclasses (class_id, name, description, level_requirement, features) VALUES
-- Warrior Subclasses
((SELECT id FROM classes WHERE name = 'Warrior'), 'Champion', 'Masters of weapon combat with enhanced critical hits.', 1, '{"improved_critical": "Critical hits on 19-20", "remarkable_athlete": "Advantage on Strength and Agility rolls"}'),

((SELECT id FROM classes WHERE name = 'Warrior'), 'Battle Master', 'Tactical warriors who use maneuvers to control the battlefield.', 1, '{"combat_maneuvers": "Special combat techniques", "tactical_wit": "Bonus to initiative"}'),

((SELECT id FROM classes WHERE name = 'Warrior'), 'Eldritch Knight', 'Warriors who blend martial prowess with arcane magic.', 1, '{"spellcasting": "Limited spellcasting", "weapon_bond": "Bond with a weapon"}'),

-- Wizard Subclasses
((SELECT id FROM classes WHERE name = 'Wizard'), 'School of Evocation', 'Masters of destructive magic and elemental forces.', 1, '{"evocation_savant": "Reduced cost for evocation spells", "sculpt_spells": "Protect allies from area spells"}'),

((SELECT id FROM classes WHERE name = 'Wizard'), 'School of Illusion', 'Masters of deception and misdirection.', 1, '{"illusion_savant": "Reduced cost for illusion spells", "improved_minor_illusion": "Enhanced minor illusion"}'),

((SELECT id FROM classes WHERE name = 'Wizard'), 'School of Divination', 'Seers who can glimpse the future.', 1, '{"divination_savant": "Reduced cost for divination spells", "portent": "Can replace dice rolls"}'),

-- Rogue Subclasses
((SELECT id FROM classes WHERE name = 'Rogue'), 'Nightwalker', 'Masters of stealth and shadow magic.', 1, '{"shadow_step": "Can teleport through shadows", "stealth_master": "Advantage on stealth rolls"}'),

((SELECT id FROM classes WHERE name = 'Rogue'), 'Syndicate', 'Criminal masterminds who excel at deception and manipulation.', 1, '{"criminal_network": "Contacts in the underworld", "deception_master": "Advantage on deception rolls"}'),

-- Guardian Subclasses
((SELECT id FROM classes WHERE name = 'Guardian'), 'Protector', 'Divine guardians who focus on protecting others.', 1, '{"divine_protection": "Can shield allies from harm", "lay_on_hands": "Heal with touch"}'),

((SELECT id FROM classes WHERE name = 'Guardian'), 'Crusader', 'Holy warriors who smite evil with divine power.', 1, '{"divine_smite": "Channel divine energy into attacks", "turn_undead": "Force undead to flee"}'),

-- Ranger Subclasses
((SELECT id FROM classes WHERE name = 'Ranger'), 'Beastbound', 'Rangers with animal companions.', 1, '{"animal_companion": "Gain a loyal animal companion", "wild_empathy": "Communicate with animals"}'),

((SELECT id FROM classes WHERE name = 'Ranger'), 'Warden of the Elements', 'Rangers who command the forces of nature.', 1, '{"elemental_magic": "Cast elemental spells", "nature_bond": "Deep connection to nature"}'),

-- Bard Subclasses
((SELECT id FROM classes WHERE name = 'Bard'), 'Troubadour', 'Entertainers who inspire through performance.', 1, '{"bardic_inspiration": "Inspire allies with performance", "entertaining": "Advantage on performance rolls"}'),

((SELECT id FROM classes WHERE name = 'Bard'), 'Wordsmith', 'Masters of language and persuasion.', 1, '{"silver_tongue": "Advantage on persuasion rolls", "linguistic_mastery": "Speak any language"}'),

-- Seraph Subclasses
((SELECT id FROM classes WHERE name = 'Seraph'), 'Divine Champion', 'Holy warriors who channel divine power.', 1, '{"divine_strike": "Channel divine energy into attacks", "divine_aura": "Protective aura around allies"}'),

((SELECT id FROM classes WHERE name = 'Seraph'), 'Celestial Guardian', 'Angelic protectors who defend the innocent.', 1, '{"celestial_wings": "Can fly with angelic wings", "divine_radiance": "Radiate divine light"}'),

-- Sorcerer Subclasses
((SELECT id FROM classes WHERE name = 'Sorcerer'), 'Elementalist', 'Sorcerers who command elemental forces.', 1, '{"elemental_mastery": "Control one element", "elemental_resistance": "Resistance to chosen element"}'),

((SELECT id FROM classes WHERE name = 'Sorcerer'), 'Primal Origin', 'Sorcerers with a connection to primal magic.', 1, '{"primal_magic": "Cast primal spells", "wild_magic": "Unpredictable magical effects"}'),

-- Warlock Subclasses
((SELECT id FROM classes WHERE name = 'Warlock'), 'Fiend', 'Warlocks bound to demonic patrons.', 1, '{"fiendish_power": "Gain demonic abilities", "hellish_rebuke": "Retaliate with fire damage"}'),

((SELECT id FROM classes WHERE name = 'Warlock'), 'Great Old One', 'Warlocks bound to cosmic entities.', 1, '{"eldritch_sight": "See through illusions", "telepathic_bond": "Communicate telepathically"}'),

-- Monk Subclasses
((SELECT id FROM classes WHERE name = 'Monk'), 'Way of the Open Hand', 'Monks who master unarmed combat.', 1, '{"open_hand_technique": "Special unarmed attacks", "wholeness_of_body": "Heal with meditation"}'),

((SELECT id FROM classes WHERE name = 'Monk'), 'Way of Shadow', 'Monks who blend martial arts with stealth.', 1, '{"shadow_arts": "Cast shadow spells", "shadow_step": "Teleport through shadows"}'),

-- Barbarian Subclasses
((SELECT id FROM classes WHERE name = 'Barbarian'), 'Path of the Berserker', 'Barbarians who embrace their rage.', 1, '{"frenzy": "Enter berserker rage", "intimidating_presence": "Terrify enemies"}'),

((SELECT id FROM classes WHERE name = 'Barbarian'), 'Path of the Totem Warrior', 'Barbarians who bond with animal spirits.', 1, '{"totem_spirit": "Gain animal spirit powers", "spirit_walker": "Communicate with spirits"}'),

-- Druid Subclasses
((SELECT id FROM classes WHERE name = 'Druid'), 'Circle of the Moon', 'Druids who master wild shape.', 1, '{"wild_shape": "Transform into animals", "combat_wild_shape": "Wild shape in combat"}'),

((SELECT id FROM classes WHERE name = 'Druid'), 'Circle of the Land', 'Druids who draw power from specific terrains.', 1, '{"natural_recovery": "Recover spell slots", "land_stride": "Move through natural terrain"}');

-- ============================================================================
-- SEED DOMAINS
-- ============================================================================
INSERT INTO domains (name, description, domain_type, level_requirement, effects) VALUES
-- Core Daggerheart Domains
('Arcana', 'The domain of innate and instinctual magic. Those who choose this path tap into the raw, enigmatic forces of the realms to manipulate both their own energy and the elements.', 'hope', 1, '{"volatile_magic": "Spend 3 Hope to reroll any number of your damage dice on an attack that deals magic damage", "spells": ["Chain Lightning", "Premonition", "Volatile Blast"]}'),

('Blade', 'The domain of weapon mastery. Whether by steel, bow, or perhaps a more specialized arm, those who follow this path have the skill to cut short the lives of others.', 'hope', 1, '{"weapon_mastery": "Advantage on attack rolls with weapons", "spells": ["Blade Dance", "Weapon Bond", "Precise Strike"]}'),

('Bone', 'The domain of tactics and the body. Practitioners of this domain have an uncanny control over their own physical abilities and an eye for predicting the behaviors of others in combat.', 'hope', 1, '{"tactical_mind": "Advantage on tactical rolls", "spells": ["Body Bash", "Tactical Strike", "Combat Reflexes"]}'),

('Codex', 'The domain of intensive magical study. Those who seek magical knowledge turn to the equations of power recorded in books, written on scrolls, etched into walls, or tattooed on bodies.', 'hope', 1, '{"scholarly_magic": "Advantage on magical research", "spells": ["Arcane Knowledge", "Spell Research", "Magical Theory"]}'),

('Grace', 'The domain of charisma. Through rapturous storytelling, charming spells, or a shroud of lies, those who channel this power define the realities of their adversaries, bending perception to their will.', 'hope', 1, '{"charismatic": "Advantage on social rolls", "spells": ["Charm Person", "Suggestion", "Mass Charm"]}'),

('Midnight', 'The domain of shadows and secrecy. Whether by clever tricks, deft magic, or the cloak of night, those who channel these forces practice the art of obscurity and can uncover sequestered treasures.', 'hope', 1, '{"shadow_magic": "Can become invisible in shadows", "spells": ["Shadow Step", "Dark Cloud", "Shadow Strike"]}'),

('Sage', 'The domain of the natural world. Those who walk this path tap into the unfettered power of the earth and its creatures to unleash raw magic.', 'hope', 1, '{"nature_magic": "Can communicate with animals", "spells": ["Healing Field", "Entangle", "Speak with Animals"]}'),

('Splendor', 'The domain of life. Through this magic, followers gain the ability to heal and, to an extent, control death.', 'hope', 1, '{"life_magic": "Enhanced healing abilities", "spells": ["Healing Hands", "Healing Strike", "Shield Aura"]}'),

('Valor', 'The domain of protection. Whether through attack or defense, those who choose this discipline channel formidable strength to protect their allies in battle.', 'hope', 1, '{"protective": "Bonus to AC when protecting others", "spells": ["I Am Your Shield", "Protective Ward", "Guardian Strike"]}');

-- ============================================================================
-- SEED EXPERIENCES
-- ============================================================================
INSERT INTO experiences (name, description, experience_type, level_requirement, effects) VALUES
-- Hope Experiences
('Heroic Deed', 'A moment of true heroism that inspires others.', 'hope', 1, '{"inspiring": "Others gain advantage when you are present", "legendary": "Stories of your deeds spread"}'),

('Mystical Awakening', 'A moment of spiritual or magical enlightenment.', 'hope', 1, '{"enlightened": "Bonus to magical abilities", "wise": "Advantage on Knowledge rolls"}'),

('Noble Sacrifice', 'Giving up something important for the greater good.', 'hope', 1, '{"selfless": "Others are inspired by your sacrifice", "blessed": "Divine favor"}'),

('Mastery', 'Achieving true skill in a particular area.', 'hope', 1, '{"expert": "Advantage on related rolls", "teacher": "Can teach others"}'),

-- Fear Experiences
('Tragic Loss', 'Losing someone or something irreplaceable.', 'fear', 1, '{"haunted": "Memories drive you", "vengeful": "Bonus against those who wronged you"}'),

('Dark Pact', 'Making a deal with malevolent forces.', 'fear', 1, '{"powerful": "Gain dark abilities", "cursed": "There is always a price"}'),

('Betrayal', 'Being betrayed by someone you trusted.', 'fear', 1, '{"paranoid": "Advantage on detecting lies", "bitter": "Harder to trust others"}'),

('Corruption', 'Being tainted by evil or dark forces.', 'fear', 1, '{"tainted": "Resistance to some effects", "feared": "Others are afraid of you"}');

-- ============================================================================
-- SEED ABILITIES
-- ============================================================================
INSERT INTO abilities (name, description, ability_type, source_id, level_requirement, effects) VALUES
-- Class Abilities
('Second Wind', 'Recover some hit points in combat.', 'class', (SELECT id FROM classes WHERE name = 'Warrior'), 1, '{"heal": "Regain 1d10+level hit points", "uses": "Once per rest"}'),

('Spellcasting', 'Cast spells using your magical knowledge.', 'class', (SELECT id FROM classes WHERE name = 'Wizard'), 1, '{"spells_known": "Number of spells you know", "spell_slots": "Number of spells you can cast"}'),

('Sneak Attack', 'Deal extra damage when you have advantage.', 'class', (SELECT id FROM classes WHERE name = 'Rogue'), 1, '{"extra_damage": "1d6 per level", "conditions": "Must have advantage"}'),

('Divine Magic', 'Cast spells through divine connection.', 'class', (SELECT id FROM classes WHERE name = 'Guardian'), 1, '{"divine_spells": "Access to divine spell list", "channel_divinity": "Special divine abilities"}'),

-- Domain Spells and Abilities
('Chain Lightning', 'Level 5 Arcana Spell - Deal lightning damage to multiple targets.', 'domain', (SELECT id FROM domains WHERE name = 'Arcana'), 5, '{"damage": "d8+3 magic damage", "targets": "Multiple targets", "range": "Far"}'),

('Premonition', 'Level 5 Arcana Spell - Gain insight into the future.', 'domain', (SELECT id FROM domains WHERE name = 'Arcana'), 5, '{"effect": "Gain advantage on next roll", "uses": "Once per rest"}'),

('Volatile Blast', 'Level 1 Arcana Spell - Unpredictable magical damage.', 'domain', (SELECT id FROM domains WHERE name = 'Arcana'), 1, '{"damage": "Variable magic damage", "range": "Close"}'),

('Blade Dance', 'Level 1 Blade Spell - Perform a deadly dance with your weapon.', 'domain', (SELECT id FROM domains WHERE name = 'Blade'), 1, '{"damage": "d8+3 physical damage", "targets": "All enemies in range"}'),

('Weapon Bond', 'Level 1 Blade Spell - Create a magical bond with your weapon.', 'domain', (SELECT id FROM domains WHERE name = 'Blade'), 1, '{"effect": "Weapon returns to hand", "duration": "Permanent"}'),

('Precise Strike', 'Level 1 Blade Spell - Make a perfectly aimed attack.', 'domain', (SELECT id FROM domains WHERE name = 'Blade'), 1, '{"damage": "d10+5 physical damage", "effect": "Automatic critical hit"}'),

('Body Bash', 'Level 1 Bone Spell - Use your body as a weapon.', 'domain', (SELECT id FROM domains WHERE name = 'Bone'), 1, '{"damage": "d6+3 physical damage", "effect": "Push target back"}'),

('Tactical Strike', 'Level 1 Bone Spell - Make a strategically perfect attack.', 'domain', (SELECT id FROM domains WHERE name = 'Bone'), 1, '{"damage": "d8+4 physical damage", "effect": "Gain advantage on next attack"}'),

('Combat Reflexes', 'Level 1 Bone Spell - React instantly to threats.', 'domain', (SELECT id FROM domains WHERE name = 'Bone'), 1, '{"effect": "Extra reaction per turn", "duration": "Until end of encounter"}'),

('Arcane Knowledge', 'Level 1 Codex Spell - Gain insight into magical phenomena.', 'domain', (SELECT id FROM domains WHERE name = 'Codex'), 1, '{"effect": "Identify magical items", "uses": "Unlimited"}'),

('Spell Research', 'Level 1 Codex Spell - Learn new spells through study.', 'domain', (SELECT id FROM domains WHERE name = 'Codex'), 1, '{"effect": "Learn one additional spell", "uses": "Once per level"}'),

('Magical Theory', 'Level 1 Codex Spell - Understand the underlying principles of magic.', 'domain', (SELECT id FROM domains WHERE name = 'Codex'), 1, '{"effect": "Advantage on magical research", "duration": "Until next rest"}'),

('Charm Person', 'Level 1 Grace Spell - Make someone friendly towards you.', 'domain', (SELECT id FROM domains WHERE name = 'Grace'), 1, '{"effect": "Target becomes friendly", "duration": "1 hour", "range": "Close"}'),

('Suggestion', 'Level 1 Grace Spell - Plant a suggestion in someone''s mind.', 'domain', (SELECT id FROM domains WHERE name = 'Grace'), 1, '{"effect": "Target follows a simple command", "duration": "8 hours", "range": "Close"}'),

('Mass Charm', 'Level 3 Grace Spell - Charm multiple people at once.', 'domain', (SELECT id FROM domains WHERE name = 'Grace'), 3, '{"effect": "Charm multiple targets", "targets": "All enemies in range", "range": "Close"}'),

('Shadow Step', 'Level 1 Midnight Spell - Teleport through shadows.', 'domain', (SELECT id FROM domains WHERE name = 'Midnight'), 1, '{"effect": "Teleport to shadow", "range": "Far", "uses": "Once per rest"}'),

('Dark Cloud', 'Level 1 Midnight Spell - Create a cloud of darkness.', 'domain', (SELECT id FROM domains WHERE name = 'Midnight'), 1, '{"effect": "Create darkness", "range": "Close", "duration": "1 minute"}'),

('Shadow Strike', 'Level 1 Midnight Spell - Attack from the shadows.', 'domain', (SELECT id FROM domains WHERE name = 'Midnight'), 1, '{"damage": "d8+4 physical damage", "effect": "Attack from stealth"}'),

('Healing Field', 'Level 4 Sage Spell - Create an area of healing.', 'domain', (SELECT id FROM domains WHERE name = 'Sage'), 4, '{"effect": "Heal all allies in area", "healing": "2 hit points", "range": "Close"}'),

('Entangle', 'Level 1 Sage Spell - Cause plants to restrain enemies.', 'domain', (SELECT id FROM domains WHERE name = 'Sage'), 1, '{"effect": "Restrain targets", "range": "Close", "duration": "1 minute"}'),

('Speak with Animals', 'Level 1 Sage Spell - Communicate with animals.', 'domain', (SELECT id FROM domains WHERE name = 'Sage'), 1, '{"effect": "Talk to animals", "duration": "10 minutes", "range": "Touch"}'),

('Healing Hands', 'Level 2 Splendor Spell - Heal with a touch.', 'domain', (SELECT id FROM domains WHERE name = 'Splendor'), 2, '{"healing": "2 hit points", "range": "Touch", "uses": "Once per rest"}'),

('Healing Strike', 'Level 7 Splendor Spell - Heal allies when you damage enemies.', 'domain', (SELECT id FROM domains WHERE name = 'Splendor'), 7, '{"effect": "Heal ally when you damage enemy", "healing": "1 hit point", "range": "Close"}'),

('Shield Aura', 'Level 8 Splendor Spell - Create a protective aura.', 'domain', (SELECT id FROM domains WHERE name = 'Splendor'), 8, '{"effect": "Reduce damage to allies", "range": "Close", "duration": "1 minute"}'),

('I Am Your Shield', 'Level 1 Valor Spell - Protect an ally from harm.', 'domain', (SELECT id FROM domains WHERE name = 'Valor'), 1, '{"effect": "Take damage for ally", "range": "Very Close", "uses": "Once per rest"}'),

('Protective Ward', 'Level 1 Valor Spell - Create a protective barrier.', 'domain', (SELECT id FROM domains WHERE name = 'Valor'), 1, '{"effect": "Reduce damage to allies", "range": "Close", "duration": "1 minute"}'),

('Guardian Strike', 'Level 1 Valor Spell - Attack to protect allies.', 'domain', (SELECT id FROM domains WHERE name = 'Valor'), 1, '{"damage": "d8+4 physical damage", "effect": "Gain advantage when protecting allies"}'),

-- Experience Abilities
('Inspire Courage', 'Bolster your allies with your heroic presence.', 'experience', (SELECT id FROM experiences WHERE name = 'Heroic Deed'), 1, '{"allies": "Allies gain advantage", "duration": "Until end of encounter"}'),

('Dark Vision', 'See in complete darkness.', 'experience', (SELECT id FROM experiences WHERE name = 'Dark Pact'), 1, '{"darkvision": "See in darkness", "range": "60 feet"}');

-- ============================================================================
-- SEED EQUIPMENT DATA (using existing items table structure)
-- ============================================================================
-- Clear existing equipment data first
DELETE FROM items WHERE source = 'scraped';

-- Insert equipment from equipment_data.json
INSERT INTO items (name, type, description, properties, source) VALUES
-- Primary Weapons
('Aantari Bow', 'primary_weapon', 'A finely crafted bow with exceptional range and accuracy.', '{"Trait": "Finesse", "Range": "Far", "Damage": "d6+11 phy", "Burden": "Two-Handed", "Tier": 4, "Feature": {"Feature_Name": "Reliable", "Effect": "+1 to attack rolls"}}', 'scraped'),

('Advanced Arcane Gauntlets', 'primary_weapon', 'Magical gauntlets that channel arcane energy through physical strikes.', '{"Trait": "Strength", "Range": "Melee", "Damage": "d10+9 mag", "Burden": "Two-Handed", "Tier": 3}', 'scraped'),

('Advanced Battleaxe', 'primary_weapon', 'A heavy two-handed axe designed for devastating melee combat.', '{"Trait": "Strength", "Range": "Melee", "Damage": "d10+9 phy", "Burden": "Two-Handed", "Tier": 3}', 'scraped'),

('Advanced Broadsword', 'primary_weapon', 'A well-balanced sword that offers both offense and defense.', '{"Trait": "Agility", "Range": "Melee", "Damage": "d8+6 phy", "Burden": "One-Handed", "Tier": 3, "Feature": {"Feature_Name": "Reliable", "Effect": "+1 to attack rolls"}}', 'scraped'),

('Advanced Crossbow', 'primary_weapon', 'A precision crossbow with excellent range and stopping power.', '{"Trait": "Finesse", "Range": "Far", "Damage": "d6+7 phy", "Burden": "One-Handed", "Tier": 3}', 'scraped'),

('Advanced Dagger', 'primary_weapon', 'A sharp, quick blade perfect for swift strikes.', '{"Trait": "Finesse", "Range": "Melee", "Damage": "d8+7 phy", "Burden": "One-Handed", "Tier": 3}', 'scraped'),

('Advanced Greatsword', 'primary_weapon', 'A massive two-handed sword that delivers devastating blows.', '{"Trait": "Strength", "Range": "Melee", "Damage": "d10+9 phy", "Burden": "Two-Handed", "Tier": 3}', 'scraped'),

('Advanced Longbow', 'primary_weapon', 'A powerful bow with exceptional range and accuracy.', '{"Trait": "Agility", "Range": "Very Far", "Damage": "d8+9 phy", "Burden": "Two-Handed", "Tier": 3}', 'scraped'),

('Advanced Longsword', 'primary_weapon', 'A versatile sword that balances offense and defense.', '{"Trait": "Agility", "Range": "Melee", "Damage": "d10+9 phy", "Burden": "Two-Handed", "Tier": 3}', 'scraped'),

('Advanced Quarterstaff', 'primary_weapon', 'A magical staff that channels instinctual power.', '{"Trait": "Instinct", "Range": "Melee", "Damage": "d10+9 phy", "Burden": "Two-Handed", "Tier": 3}', 'scraped'),

-- Secondary Weapons
('Advanced Grappler', 'secondary_weapon', 'A hooked weapon designed to pull enemies closer.', '{"Trait": "Finesse", "Range": "Close", "Damage": "d6+4 phy", "Burden": "One-Handed", "Tier": 3, "Feature": {"Feature_Name": "Hooked", "Effect": "On a successful attack, you can pull the target into Melee range."}}', 'scraped'),

('Advanced Hand Crossbow', 'secondary_weapon', 'A compact crossbow perfect for off-hand use.', '{"Trait": "Finesse", "Range": "Far", "Damage": "d6+5 phy", "Burden": "One-Handed", "Tier": 3}', 'scraped'),

-- Armor
('Advanced Chainmail Armor', 'armor', 'Heavy metal armor that provides excellent protection but limits mobility.', '{"Base_Score": 6, "Tier": 3, "Feature": {"Feature_Name": "Heavy", "Effect": "−1 to Evasion"}}', 'scraped'),

('Advanced Full Plate Armor', 'armor', 'The heaviest armor available, offering maximum protection.', '{"Base_Score": 6, "Tier": 3, "Feature": {"Feature_Name": "Heavy", "Effect": "−1 to Evasion"}}', 'scraped'),

('Advanced Gambeson Armor', 'armor', 'Light padded armor that provides basic protection without mobility penalties.', '{"Base_Score": 5, "Tier": 3}', 'scraped'),

('Advanced Leather Armor', 'armor', 'Flexible leather armor that provides protection without hindering movement.', '{"Base_Score": 5, "Tier": 3}', 'scraped'),

-- Consumables
('Acidpaste', 'consumable', 'This paste eats away walls and other surfaces in bright flashes.', NULL, 'scraped'),

('Attune Potion', 'consumable', 'You gain a +1 bonus to your next Instinct Roll.', NULL, 'scraped'),

('Bolster Potion', 'consumable', 'You gain a +1 bonus to your next Strength Roll.', NULL, 'scraped'),

('Charm Potion', 'consumable', 'You gain a +1 bonus to your next Presence Roll.', NULL, 'scraped'),

('Control Potion', 'consumable', 'You gain a +1 bonus to your next Finesse Roll.', NULL, 'scraped'),

('Enlighten Potion', 'consumable', 'You gain a +1 bonus to your next Knowledge Roll.', NULL, 'scraped'),

('Health Potion', 'consumable', 'A magical potion that restores health when consumed.', NULL, 'scraped'),

('Stamina Potion', 'consumable', 'A potion that restores energy and reduces fatigue.', NULL, 'scraped'),

('Stride Potion', 'consumable', 'You gain a +1 bonus to your next Agility Roll.', NULL, 'scraped'),

-- Items
('Airblade Charm', 'item', 'You can attach this charm to a weapon with a Melee range. Three times per rest, you can activate the charm and attack a target within Close range.', NULL, 'scraped'),

('Alistair''s Torch', 'item', 'You can light this magic torch at will. The flame''s light fills a much larger space than it should, enough to illuminate a cave bright as day.', NULL, 'scraped'),

('Arcane Cloak', 'item', 'A creature with a Spellcast trait wearing this cloak can adjust its color, texture, and size at will.', NULL, 'scraped'),

('Arcane Prism', 'item', 'Position this prism in a location of your choosing and activate it. All allies within Close range of it gain a +1 bonus to their Spellcast Rolls.', NULL, 'scraped'),

('Bag of Ficklesand', 'item', 'You can convince this small bag of sand to be much heavier or lighter with a successful Presence Roll (10).', NULL, 'scraped'),

('Blinding Orb', 'item', 'You can activate this orb to create a flash of bright light. All targets within Close range become Vulnerable until they mark HP.', NULL, 'scraped'),

('Blood of the Yorgi', 'item', 'You can drink this blood to disappear from where you are and immediately reappear at a point you can see within Very Far range.', NULL, 'scraped'),

('Bloodstone', 'item', 'You can attach this stone to a weapon that doesn''t already have a feature. The weapon gains the following feature. Brutal: When you roll the maximum value on a damage die, roll an additional damage die.', NULL, 'scraped'),

('Box of Many Goods', 'item', 'Once per long rest, you can open this small box and roll a d12. On a result of 1–6, it''s empty. On a result of 7–10, it contains one random common consumable.', NULL, 'scraped'),

('Bridge Seed', 'item', 'Thick vines grow from your location to a point of your choice within Far range, allowing you to climb up or across them.', NULL, 'scraped'),

('Calming Pendant', 'item', 'When you would mark your last Stress, roll a d6. On a result of 5 or higher, don''t mark it.', NULL, 'scraped'),

('Channelstone', 'item', 'You can use this stone to take a spell or grimoire from your vault, use it once, and return it to your vault.', NULL, 'scraped'),

('Circle of the Void', 'item', 'Mark a Stress to create a void that extends up to Far range. No magic can be cast inside the void, and creatures within the void are immune to magic damage.', NULL, 'scraped'),

('Clay Companion', 'item', 'When you sculpt this ball of clay into a clay animal companion, it behaves as that animal.', NULL, 'scraped'),

('Companion Case', 'item', 'This case can fit a small animal companion. While the companion is inside, the animal and case are immune to all damage and harmful effects.', NULL, 'scraped'),

('Corrector Sprite', 'item', 'This tiny sprite sits in the curve of your ear canal and whispers helpful advice during combat. Once per short rest, you can gain advantage on an attack roll.', NULL, 'scraped'),

('Dual Flask', 'item', 'This flask can hold two different liquids. You can swap between them by flipping a small switch on the flask''s side.', NULL, 'scraped'),

('Empty Chest', 'item', 'This magical chest appears empty. When you speak a specific trigger word or action and open the chest, you can see the items stored within it.', NULL, 'scraped'),

('Featherbone', 'item', 'You can use this bone to control your falling speed for a number of minutes equal to your level.', NULL, 'scraped'),

('Fire Jar', 'item', 'You can pour out the strange liquid contents of this jar to instantly produce fire. The contents regenerate when you take a long rest.', NULL, 'scraped'),

('Gecko Gloves', 'item', 'You can climb up vertical surfaces and across ceilings.', NULL, 'scraped'),

('Gill Salve', 'item', 'You can apply this salve to your neck to breathe underwater for a number of minutes equal to your level.', NULL, 'scraped'),

('Glamour Stone', 'item', 'Activate this pebble-sized stone to memorize the appearance of someone you can see. Spend a Hope to magically recreate this guise on yourself as an illusion.', NULL, 'scraped'),

('Glider', 'item', 'While falling, you can mark a Stress to deploy this small parachute and glide safely to the ground.', NULL, 'scraped'),

('Homing Compasses', 'item', 'These two compasses point toward each other no matter how far apart they are.', NULL, 'scraped'),

('Hopehold Flare', 'item', 'When you use this flare, allies within Close range roll a d6 when they spend a Hope. On a result of 6, they gain the effect of that Hope without spending it.', NULL, 'scraped'),

('Hopekeeper Locket', 'item', 'During a long rest, if you have 6 Hope, you can spend a Hope to imbue this locket with your bountiful resolve.', NULL, 'scraped'),

('Infinite Bag', 'item', 'When you store items in this bag, they are kept in a pocket dimension that never runs out of space. You can retrieve an item at any time.', NULL, 'scraped'),

('Jar of Lost Voices', 'item', 'You can open this jar to release a deafening echo of voices for a number of minutes equal to your Instinct.', NULL, 'scraped'),

('Jumping Root', 'item', 'Eat this root to leap up to Far range once without needing to roll.', NULL, 'scraped'),

('Knowledge Stone', 'item', 'If you die while holding this stone, an ally can take a card from your loadout to place in their loadout or vault.', NULL, 'scraped'),

('Lakestrider Boots', 'item', 'You can walk on the surface of water as if it were soft ground.', NULL, 'scraped'),

('Lorekeeper', 'item', 'You can store the name and details of up to three hostile creatures inside this book. You gain a +1 bonus to action rolls against those creatures.', NULL, 'scraped'),

('Manacles', 'item', 'This pair of locking cuffs comes with a key.', NULL, 'scraped'),

('Mirror of Marigold', 'item', 'When you take damage, you can spend a Hope to negate that damage, after which the mirror shatters.', NULL, 'scraped'),

('Morphing Clay', 'item', 'You can spend a Hope to use this clay, altering your face enough to make you unrecognizable until your next rest.', NULL, 'scraped'),

('Ogre Musk', 'item', 'You can use this musk to prevent anyone from tracking you by mundane or magical means until your next rest.', NULL, 'scraped'),

('Phoenix Feather', 'item', 'If you have at least one Phoenix Feather on you when you fall unconscious, you gain a +1 bonus to the roll you make to determine whether you gain a scar.', NULL, 'scraped'),

('Piercing Arrows', 'item', 'Three times per rest when you succeed on an attack with one of these arrows, you can add your Proficiency to the damage roll.', NULL, 'scraped'),

('Piper Whistle', 'item', 'This handcrafted whistle has a distinctive sound. When you blow this whistle, its piercing tone can be heard within a 1-mile radius.', NULL, 'scraped'),

('Portal Seed', 'item', 'You can plant this seed in the ground to grow a portal in that spot. The portal is ready to use in 24 hours.', NULL, 'scraped'),

('Premium Bedroll', 'item', 'During downtime, you automatically clear a Stress.', NULL, 'scraped'),

('Speaking Orbs', 'item', 'This pair of orbs allows any creatures holding them to communicate with each other across any distance.', NULL, 'scraped'),

('Skeleton Key', 'item', 'When you use this key to open a locked door, you gain advantage on the Finesse Roll.', NULL, 'scraped'),

('Sleeping Sap', 'item', 'You can drink this potion to fall asleep for a full night''s rest. You clear all Stress upon waking.', NULL, 'scraped'),

('Sweet Moss', 'item', 'You can consume this moss during a rest to clear 1d10 HP or 1d10 Stress.', NULL, 'scraped'),

('Suspended Rod', 'item', 'This flat rod is inscribed with runes. When you activate the rod, it is immediately suspended in place.', NULL, 'scraped');

-- ============================================================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_ancestries_name ON ancestries(name);
CREATE INDEX IF NOT EXISTS idx_communities_name ON communities(name);
CREATE INDEX IF NOT EXISTS idx_classes_name ON classes(name);
CREATE INDEX IF NOT EXISTS idx_subclasses_class_id ON subclasses(class_id);
CREATE INDEX IF NOT EXISTS idx_subclasses_name ON subclasses(name);
CREATE INDEX IF NOT EXISTS idx_domains_name ON domains(name);
CREATE INDEX IF NOT EXISTS idx_domains_type ON domains(domain_type);
CREATE INDEX IF NOT EXISTS idx_experiences_name ON experiences(name);
CREATE INDEX IF NOT EXISTS idx_experiences_type ON experiences(experience_type);
CREATE INDEX IF NOT EXISTS idx_abilities_name ON abilities(name);
CREATE INDEX IF NOT EXISTS idx_abilities_type ON abilities(ability_type);
CREATE INDEX IF NOT EXISTS idx_abilities_source ON abilities(source_id);

-- ============================================================================
-- CREATE VIEWS FOR COMMON QUERIES
-- ============================================================================
-- View for character creation options
CREATE OR REPLACE VIEW character_creation_options AS
SELECT 
    a.name as ancestry,
    a.description as ancestry_description,
    a.traits as ancestry_traits,
    c.name as community,
    c.description as community_description,
    cl.name as class,
    cl.description as class_description,
    cl.starting_hit_points,
    cl.starting_stress
FROM ancestries a
CROSS JOIN communities c
CROSS JOIN classes cl;

-- View for available subclasses by class
CREATE OR REPLACE VIEW class_subclasses AS
SELECT 
    c.name as class_name,
    s.name as subclass_name,
    s.description as subclass_description,
    s.level_requirement,
    s.features
FROM classes c
JOIN subclasses s ON c.id = s.class_id;

-- View for equipment by tier
CREATE OR REPLACE VIEW equipment_by_tier AS
SELECT 
    name,
    type,
    description,
    properties->>'Tier' as tier,
    properties->>'Trait' as trait,
    properties->>'Range' as range,
    properties->>'Damage' as damage
FROM items
WHERE properties->>'Tier' IS NOT NULL
ORDER BY (properties->>'Tier')::int, type, name;

-- ============================================================================
-- CREATE FUNCTIONS FOR GAME DATA RETRIEVAL
-- ============================================================================
-- Function to get character creation data
CREATE OR REPLACE FUNCTION get_character_creation_data()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'ancestries', (SELECT json_agg(json_build_object('name', name, 'description', description, 'traits', traits, 'features', features)) FROM ancestries),
        'communities', (SELECT json_agg(json_build_object('name', name, 'description', description, 'starting_equipment', starting_equipment, 'features', features)) FROM communities),
        'classes', (SELECT json_agg(json_build_object('name', name, 'description', description, 'starting_hit_points', starting_hit_points, 'starting_stress', starting_stress, 'starting_equipment', starting_equipment, 'features', features)) FROM classes),
        'subclasses', (SELECT json_agg(json_build_object('class', c.name, 'name', s.name, 'description', s.description, 'level_requirement', s.level_requirement, 'features', s.features)) FROM subclasses s JOIN classes c ON s.class_id = c.id),
        'domains', (SELECT json_agg(json_build_object('name', name, 'description', description, 'domain_type', domain_type, 'level_requirement', level_requirement, 'effects', effects)) FROM domains),
        'experiences', (SELECT json_agg(json_build_object('name', name, 'description', description, 'experience_type', experience_type, 'level_requirement', level_requirement, 'effects', effects)) FROM experiences)
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get equipment by type and tier
CREATE OR REPLACE FUNCTION get_equipment_by_type_and_tier(equipment_type TEXT, min_tier INTEGER DEFAULT 1, max_tier INTEGER DEFAULT 4)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_agg(json_build_object(
        'name', name,
        'type', type,
        'description', description,
        'properties', properties
    )) INTO result
    FROM items
    WHERE type = equipment_type
    AND (properties->>'Tier')::int BETWEEN min_tier AND max_tier
    ORDER BY (properties->>'Tier')::int, name;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get all equipment
CREATE OR REPLACE FUNCTION get_all_equipment()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_agg(json_build_object(
        'name', name,
        'type', type,
        'description', description,
        'properties', properties
    )) INTO result
    FROM items
    ORDER BY type, name;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================
-- Grant read access to all tables for authenticated users
GRANT SELECT ON ancestries TO authenticated;
GRANT SELECT ON communities TO authenticated;
GRANT SELECT ON classes TO authenticated;
GRANT SELECT ON subclasses TO authenticated;
GRANT SELECT ON domains TO authenticated;
GRANT SELECT ON experiences TO authenticated;
GRANT SELECT ON abilities TO authenticated;
GRANT SELECT ON items TO authenticated;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION get_character_creation_data() TO authenticated;
GRANT EXECUTE ON FUNCTION get_equipment_by_type_and_tier(TEXT, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION get_all_equipment() TO authenticated;

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================
DO $$
BEGIN
    RAISE NOTICE 'Daggerheart game data seeding completed successfully!';
    RAISE NOTICE 'Tables created: ancestries, communities, classes, subclasses, domains, experiences, abilities';
    RAISE NOTICE 'Equipment data seeded into existing items table';
    RAISE NOTICE 'Views created: character_creation_options, class_subclasses, equipment_by_tier';
    RAISE NOTICE 'Functions created: get_character_creation_data(), get_equipment_by_type_and_tier(), get_all_equipment()';
    RAISE NOTICE 'All data is now available for character creation and game mechanics!';
END $$;
