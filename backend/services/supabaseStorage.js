const supabase = require('../config/supabase');

/**
 * Supabase Storage Service
 * Handles all data storage operations for campaigns, characters, and conversation history
 */
class SupabaseStorage {
  constructor() {
    this.supabase = supabase;
  }

  /**
   * Store campaign data from AI response
   */
  async storeCampaign(sessionId, campaignData) {
    try {
      console.log('🗄️ Storing campaign data:', campaignData);
      
      const { data, error } = await this.supabase
        .from('campaigns')
        .insert({
          title: campaignData.title,
          description: campaignData.description,
          story_length: campaignData.storyLength,
          total_chapters: campaignData.totalChapters,
          current_chapter: 1,
          campaign_data: campaignData.campaignData,
          world_state: campaignData.worldState || {},
          is_active: true,
          max_players: 1
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Error storing campaign:', error);
        throw error;
      }

      console.log('✅ Campaign stored with ID:', data.id);
      return data.id;
    } catch (error) {
      console.error('❌ SupabaseStorage.storeCampaign error:', error);
      throw error;
    }
  }

  /**
   * Store character data from AI response
   */
  async storeCharacter(sessionId, characterData, campaignId = null) {
    try {
      console.log('🗄️ Storing character data:', characterData);
      
      const { data, error } = await this.supabase
        .from('characters')
        .insert({
          name: characterData.name,
          ancestry: characterData.ancestry,
          class: characterData.class,
          community: characterData.community,
          level: characterData.level || 1,
          experience: characterData.experience || 0,
          agility: characterData.agility || 0,
          strength: characterData.strength || 0,
          finesse: characterData.finesse || 0,
          instinct: characterData.instinct || 0,
          presence: characterData.presence || 0,
          knowledge: characterData.knowledge || 0,
          hit_points_current: characterData.hit_points_current || 6,
          hit_points_max: characterData.hit_points_max || 6,
          stress_current: characterData.stress_current || 0,
          stress_max: characterData.stress_max || 6,
          hope_tokens: characterData.hope_tokens || 2,
          fear_tokens: characterData.fear_tokens || 0,
          domains: characterData.domains || [],
          experiences: characterData.experiences || [],
          primary_weapon: characterData.primary_weapon || null,
          armor: characterData.armor || null,
          accessories: characterData.accessories || null,
          is_active: true
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Error storing character:', error);
        throw error;
      }

      // Store equipment if provided
      if (characterData.equipment) {
        await this.storeCharacterEquipment(data.id, characterData.equipment);
      }

      // Store inventory if provided
      if (characterData.inventory) {
        await this.storeCharacterInventory(data.id, characterData.inventory);
      }

      // Link character to campaign if campaignId is provided
      if (campaignId) {
        try {
          const { error: playerError } = await this.supabase
            .from('campaign_players')
            .insert({
              campaign_id: campaignId,
              character_id: data.id,
              current_location: 'starting_location',
              chapter_progress: 1,
              is_online: true
            });

          if (playerError) {
            console.warn('⚠️ Could not link character to campaign:', playerError);
          } else {
            console.log('✅ Character linked to campaign:', campaignId);
          }
        } catch (linkError) {
          console.warn('⚠️ Error linking character to campaign:', linkError);
        }
      }

      console.log('✅ Character stored with ID:', data.id);
      return data.id;
    } catch (error) {
      console.error('❌ SupabaseStorage.storeCharacter error:', error);
      throw error;
    }
  }

  /**
   * Store character equipment
   */
  async storeCharacterEquipment(characterId, equipment) {
    try {
      if (equipment.primary_weapon) {
        await this.supabase
          .from('character_inventory')
          .insert({
            character_id: characterId,
            item_id: equipment.primary_weapon.id,
            is_equipped: true,
            acquired_location: 'starting_equipment'
          });
      }

      if (equipment.secondary_weapon) {
        await this.supabase
          .from('character_inventory')
          .insert({
            character_id: characterId,
            item_id: equipment.secondary_weapon.id,
            is_equipped: true,
            acquired_location: 'starting_equipment'
          });
      }

      if (equipment.armor) {
        await this.supabase
          .from('character_inventory')
          .insert({
            character_id: characterId,
            item_id: equipment.armor.id,
            is_equipped: true,
            acquired_location: 'starting_equipment'
          });
      }

      console.log('✅ Character equipment stored');
    } catch (error) {
      console.error('❌ Error storing character equipment:', error);
      throw error;
    }
  }

  /**
   * Store character inventory
   */
  async storeCharacterInventory(characterId, inventory) {
    try {
      for (const item of inventory) {
        await this.supabase
          .from('character_inventory')
          .insert({
            character_id: characterId,
            item_id: item.id,
            quantity: item.quantity || 1,
            is_equipped: item.is_equipped || false,
            acquired_location: 'starting_inventory'
          });
      }

      console.log('✅ Character inventory stored');
    } catch (error) {
      console.error('❌ Error storing character inventory:', error);
      throw error;
    }
  }

  /**
   * Store conversation history
   */
  async storeConversationHistory(sessionId, history, campaignId = null) {
    try {
      console.log('🗄️ Storing conversation history, messages:', history.length);
      
      const { data, error } = await this.supabase
        .from('campaign_state')
        .upsert({
          campaign_id: campaignId,
          ai_conversation_history: history,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('❌ Error storing conversation history:', error);
        throw error;
      }

      console.log('✅ Conversation history stored');
      return data;
    } catch (error) {
      console.error('❌ SupabaseStorage.storeConversationHistory error:', error);
      throw error;
    }
  }

  /**
   * Store campaign state with phase tracking
   */
  async storeCampaignState(campaignId, phase, phase1SessionId = null, phase2SessionId = null, cachedContentName = null) {
    try {
      console.log('🗄️ Storing campaign state for phase:', phase);
      
      const { data, error } = await this.supabase
        .from('campaign_state')
        .upsert({
          campaign_id: campaignId,
          session_phase: phase,
          phase1_session_id: phase1SessionId,
          phase2_session_id: phase2SessionId,
          cached_content_name: cachedContentName,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('❌ Error storing campaign state:', error);
        throw error;
      }

      console.log('✅ Campaign state stored');
      return data;
    } catch (error) {
      console.error('❌ SupabaseStorage.storeCampaignState error:', error);
      throw error;
    }
  }

  /**
   * Retrieve campaign data
   */
  async getCampaign(campaignId) {
    try {
      const { data, error } = await this.supabase
        .from('campaigns')
        .select('*')
        .eq('id', campaignId)
        .single();

      if (error) {
        console.error('❌ Error retrieving campaign:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('❌ SupabaseStorage.getCampaign error:', error);
      throw error;
    }
  }

  /**
   * Retrieve character data
   */
  async getCharacter(characterId) {
    try {
      const { data, error } = await this.supabase
        .from('characters')
        .select(`
          *,
          character_inventory (
            *,
            items (*)
          )
        `)
        .eq('id', characterId)
        .single();

      if (error) {
        console.error('❌ Error retrieving character:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('❌ SupabaseStorage.getCharacter error:', error);
      throw error;
    }
  }

  /**
   * Retrieve conversation history
   */
  async getConversationHistory(campaignId) {
    try {
      const { data, error } = await this.supabase
        .from('campaign_state')
        .select('ai_conversation_history')
        .eq('campaign_id', campaignId)
        .single();

      if (error) {
        console.error('❌ Error retrieving conversation history:', error);
        return [];
      }

      return data?.ai_conversation_history || [];
    } catch (error) {
      console.error('❌ SupabaseStorage.getConversationHistory error:', error);
      return [];
    }
  }

  /**
   * Parse campaign data from AI response
   */
  parseCampaignData(aiResponse) {
    const message = aiResponse.message || '';
    
    // Extract campaign title from tags (handle both formats)
    const titleMatch = message.match(/\*\*\[CAMPAIGN_TITLE\]\*?\*?:\s*([^\n]+)/i) || 
                      message.match(/\*\*\[CAMPAIGN TITLE\]\*?\*?:\s*([^\n]+)/i) ||
                      message.match(/\*\*Campaign Title\*\*[:\s]*([^\n]+)/i) ||
                      message.match(/Campaign Title[:\s]*([^\n]+)/i);
    const title = titleMatch ? titleMatch[1].trim() : 'Untitled Campaign';

    // Extract description from tags (handle both formats)
    const descMatch = message.match(/\*\*\[CAMPAIGN_DESCRIPTION\]\*?\*?:\s*([^\n]+)/i) || 
                     message.match(/\*\*\[CAMPAIGN DESCRIPTION\]\*?\*?:\s*([^\n]+)/i) ||
                     message.match(/\*\*Campaign Description\*\*[:\s]*([^\n]+)/i) ||
                     message.match(/Campaign Description[:\s]*([^\n]+)/i) ||
                     message.match(/Campaign Overview[:\s]*([^\n]+)/i);
    const description = descMatch ? descMatch[1].trim() : '';

    // Extract story length from tags (handle both formats)
    const lengthMatch = message.match(/\*\*\[CAMPAIGN_LENGTH\]\*?\*?:\s*([^\n]+)/i) || 
                       message.match(/\*\*Campaign Length\*\*[:\s]*([^\n]+)/i) ||
                       message.match(/Campaign Length[:\s]*([^\n]+)/i) ||
                       message.match(/(Short|Medium|Long)\s+campaign/i);
    
    // Extract only the length value (short, medium, long) from strings like 'short (4 chapters)'
    let storyLength = 'short'; // default
    if (lengthMatch) {
      const rawLength = lengthMatch[1].toLowerCase();
      if (rawLength.includes('short')) {
        storyLength = 'short';
      } else if (rawLength.includes('medium')) {
        storyLength = 'medium';
      } else if (rawLength.includes('long')) {
        storyLength = 'long';
      }
    }

    // Calculate total chapters based on length (4 for short, 8 for medium, 12 for long)
    const totalChapters = storyLength === 'short' ? 4 : 
                         storyLength === 'medium' ? 8 : 12;
    
    

    return {
      title,
      description,
      storyLength,
      totalChapters,
      campaignData: {
        setting: this.extractSetting(message),
        conflict: this.extractConflict(message),
        goals: this.extractGoals(message)
      },
      worldState: {}
    };
  }

  /**
   * Parse character data from AI response
   */
  parseCharacterData(aiResponse) {
    const message = aiResponse.message || '';
    
    // Extract character name from tags
    const nameMatch = message.match(/\*\*\[CHARACTER_NAME\]\*?\*?:\s*([^\n]+)/i) || 
                     message.match(/NAME[:\s]*([^\n]+)/i);
    const name = nameMatch ? nameMatch[1].trim() : 'Unknown';

    // Extract class from tags
    const classMatch = message.match(/\*\*\[CHARACTER_CLASS\]\*?\*?:\s*([^\n]+)/i) || 
                      message.match(/CLASS[:\s]*([^\n]+)/i);
    const characterClass = classMatch ? classMatch[1].trim() : '';

    // Extract ancestry from tags
    const ancestryMatch = message.match(/\*\*\[CHARACTER_ANCESTRY\]\*?\*?:\s*([^\n]+)/i) || 
                         message.match(/ANCESTRY[:\s]*([^\n]+)/i);
    const ancestry = ancestryMatch ? ancestryMatch[1].trim() : '';

    // Extract community from tags
    const communityMatch = message.match(/\*\*\[CHARACTER_COMMUNITY\]\*?\*?:\s*([^\n]+)/i) || 
                          message.match(/COMMUNITY[:\s]*([^\n]+)/i);
    const community = communityMatch ? communityMatch[1].trim() : '';

    // Extract traits
    const traits = this.extractTraits(message);

    // Extract HP from tags
    const hpMatch = message.match(/\*\*\[CHARACTER_HP\]\*?\*?:\s*(\d+)/i) || 
                   message.match(/HP[:\s]*(\d+)/i);
    const hitPoints = hpMatch ? parseInt(hpMatch[1]) : 6;

    // Extract Hope tokens from tags
    const hopeMatch = message.match(/\*\*\[CHARACTER_HOPE\]\*?\*?:\s*(\d+)/i) || 
                     message.match(/HOPE[:\s]*\[X\]\s*\[X\]/i);
    const hopeTokens = hopeMatch ? parseInt(hopeMatch[1]) : 2;

    return {
      name,
      class: characterClass,
      ancestry,
      community,
      level: 1,
      ...traits,
      hitPoints,
      hopeTokens,
      equipment: this.extractEquipment(message),
      inventory: this.extractInventory(message)
    };
  }

  /**
   * Extract traits from character sheet
   */
  extractTraits(message) {
    const traits = {};
    const traitPatterns = {
      agility: /AGILITY[:\s]*([+-]?\d+)/i,
      strength: /STRENGTH[:\s]*([+-]?\d+)/i,
      finesse: /FINESSE[:\s]*([+-]?\d+)/i,
      instinct: /INSTINCT[:\s]*([+-]?\d+)/i,
      presence: /PRESENCE[:\s]*([+-]?\d+)/i,
      knowledge: /KNOWLEDGE[:\s]*([+-]?\d+)/i
    };

    for (const [trait, pattern] of Object.entries(traitPatterns)) {
      const match = message.match(pattern);
      traits[trait] = match ? parseInt(match[1]) : 0;
    }

    return traits;
  }

  /**
   * Extract equipment from character sheet
   */
  extractEquipment(message) {
    // This would need to be implemented based on your equipment parsing logic
    // For now, return empty object
    return {};
  }

  /**
   * Extract inventory from character sheet
   */
  extractInventory(message) {
    // This would need to be implemented based on your inventory parsing logic
    // For now, return empty array
    return [];
  }

  /**
   * Extract setting from campaign description
   */
  extractSetting(message) {
    const settingMatch = message.match(/Setting[:\s]*([^\n]+)/i);
    return settingMatch ? settingMatch[1].trim() : '';
  }

  /**
   * Extract conflict from campaign description
   */
  extractConflict(message) {
    const conflictMatch = message.match(/Conflict[:\s]*([^\n]+)/i);
    return conflictMatch ? conflictMatch[1].trim() : '';
  }

  /**
   * Extract goals from campaign description
   */
  extractGoals(message) {
    const goalsMatch = message.match(/Goals[:\s]*([^\n]+)/i);
    return goalsMatch ? goalsMatch[1].trim() : '';
  }

  /**
   * Extract equipment from character data using new tag format
   */
  extractEquipment(message) {
    const equipment = {};
    
    // Extract primary weapon
    const primaryWeapon = message.match(/\*\*\[PRIMARY_WEAPON\]\*?\*?:\s*([^\n]+)/i);
    if (primaryWeapon) {
      const weaponName = primaryWeapon[1].trim();
      equipment[weaponName] = { equipped: true, quantity: 1 };
    }
    
    // Extract secondary weapon
    const secondaryWeapon = message.match(/\*\*\[SECONDARY_WEAPON\]\*?\*?:\s*([^\n]+)/i);
    if (secondaryWeapon) {
      const weaponName = secondaryWeapon[1].trim();
      equipment[weaponName] = { equipped: true, quantity: 1 };
    }
    
    // Extract armor
    const armor = message.match(/\*\*\[ARMOR\]\*?\*?:\s*([^\n]+)/i);
    if (armor) {
      const armorName = armor[1].trim();
      equipment[armorName] = { equipped: true, quantity: 1 };
    }
    
    // Extract shield
    const shield = message.match(/\*\*\[SHIELD\]\*?\*?:\s*([^\n]+)/i);
    if (shield) {
      const shieldName = shield[1].trim();
      equipment[shieldName] = { equipped: true, quantity: 1 };
    }
    
    // ACCESSORIES are handled by extractInventory, not equipment
    
    // Extract special items (comma-separated list)
    const specialItems = message.match(/\*\*\[SPECIAL_ITEMS\]\*?\*?:\s*([^\n]+)/i);
    if (specialItems) {
      const specialItemsList = specialItems[1].split(',').map(item => item.trim());
      specialItemsList.forEach(item => {
        if (item) {
          equipment[item] = { equipped: true, quantity: 1 };
        }
      });
    }
    
    // Fallback: Look for legacy equipment tags
    const equipmentMatch = message.match(/\*\*\[CHARACTER_EQUIPMENT\]\*?\*?:\s*([^\n]+)/i) ||
                         message.match(/EQUIPMENT[:\s]*([^\n]+)/i);
    
    if (equipmentMatch && Object.keys(equipment).length === 0) {
      const equipmentText = equipmentMatch[1].trim();
      const equipmentList = equipmentText.split(',').map(item => item.trim());
      
      equipmentList.forEach(item => {
        if (item) {
          equipment[item] = { equipped: true, quantity: 1 };
        }
      });
    }
    
    // Fallback: Look for old format patterns
    if (Object.keys(equipment).length === 0) {
      const weaponMatch = message.match(/\*\s*Primary Weapon:\s*([^(]+)/i) ||
                           message.match(/\*([^(]+)\s*\([^)]+\)\*/i);
      const shieldMatch = message.match(/\*\s*Shield:\s*([^(]+)/i);
      const armorMatch = message.match(/\*\s*Armor:\s*([^(]+)/i);
      
      if (weaponMatch) {
        const weaponName = weaponMatch[1].trim().split(' ')[0];
        equipment[weaponName] = { equipped: true, quantity: 1 };
      }
      
      if (shieldMatch) {
        const shieldName = shieldMatch[1].trim().split(' ')[0];
        equipment[shieldName] = { equipped: true, quantity: 1 };
      }
      
      if (armorMatch) {
        const armorName = armorMatch[1].trim().split(' ')[0];
        equipment[armorName] = { equipped: true, quantity: 1 };
      }
      
      // Accessories like torch, rope, supplies are handled by extractInventory, not equipment
    }
    
    return equipment;
  }

  /**
   * Extract inventory from character data using new tag format
   */
  extractInventory(message) {
    const inventory = [];
    
    // Extract accessories (comma-separated list)
    const accessories = message.match(/\*\*\[ACCESSORIES\]\*?\*?:\s*([^\n]+)/i);
    if (accessories) {
      const accessoriesList = accessories[1].split(',').map(item => item.trim());
      accessoriesList.forEach(item => {
        if (item) {
          inventory.push({
            name: item,
            quantity: 1,
            equipped: false
          });
        }
      });
    }
    
    // Extract special items (comma-separated list)
    const specialItems = message.match(/\*\*\[SPECIAL_ITEMS\]\*?\*?:\s*([^\n]+)/i);
    if (specialItems) {
      const specialItemsList = specialItems[1].split(',').map(item => item.trim());
      specialItemsList.forEach(item => {
        if (item) {
          inventory.push({
            name: item,
            quantity: 1,
            equipped: false
          });
        }
      });
    }
    
    // Extract currency
    const currency = message.match(/\*\*\[CURRENCY\]\*?\*?:\s*([^\n]+)/i);
    if (currency) {
      const currencyText = currency[1].trim();
      inventory.push({
        name: currencyText,
        quantity: 1,
        equipped: false
      });
    }
    
    // Fallback: Look for legacy inventory tags
    const inventoryMatch = message.match(/\*\*\[CHARACTER_INVENTORY\]\*?\*?:\s*([^\n]+)/i) ||
                          message.match(/INVENTORY[:\s]*([^\n]+)/i);
    
    if (inventoryMatch && inventory.length === 0) {
      const inventoryText = inventoryMatch[1].trim();
      const inventoryList = inventoryText.split(',').map(item => item.trim());
      
      inventoryList.forEach(item => {
        if (item) {
          inventory.push({
            name: item,
            quantity: 1,
            equipped: false
          });
        }
      });
    }
    
    // If no specific inventory found, use equipment as inventory
    if (inventory.length === 0) {
      const equipment = this.extractEquipment(message);
      
      Object.keys(equipment).forEach(item => {
        inventory.push({
          name: item,
          quantity: equipment[item].quantity || 1,
          equipped: equipment[item].equipped || false
        });
      });
    }
    
    return inventory;
  }

  /**
   * Create a save point
   */
  async createSavePoint(savePointData) {
    try {
      const { data, error } = await this.supabase
        .from('save_points')
        .insert([{
          campaign_id: savePointData.campaign_id,
          character_id: savePointData.character_id,
          save_point_data: savePointData.save_point_data,
          cached_content_name: savePointData.cached_content_name,
          session_id: savePointData.session_id,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('❌ Error creating save point:', error);
        throw error;
      }

      console.log('✅ Save point created:', data.id);
      return data.id;
    } catch (error) {
      console.error('❌ Error creating save point:', error);
      throw error;
    }
  }

  /**
   * Get save point by ID
   */
  async getSavePoint(savePointId) {
    try {
      const { data, error } = await this.supabase
        .from('save_points')
        .select('*')
        .eq('id', savePointId)
        .single();

      if (error) {
        console.error('❌ Error getting save point:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('❌ Error getting save point:', error);
      throw error;
    }
  }

  /**
   * Get all save points for a campaign
   */
  async getCampaignSavePoints(campaignId) {
    try {
      const { data, error } = await this.supabase
        .from('save_points')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Error getting campaign save points:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('❌ Error getting campaign save points:', error);
      throw error;
    }
  }

  /**
   * Get campaign state by session ID
   */
  async getCampaignState(sessionId) {
    try {
      const { data, error } = await this.supabase
        .from('campaign_state')
        .select('*')
        .or(`phase1_session_id.eq.${sessionId},phase2_session_id.eq.${sessionId}`)
        .order('updated_at', { ascending: false })
        .limit(1);

      if (error) {
        console.error('❌ Error getting campaign state:', error);
        throw error;
      }

      // Return the first (most recent) record or null if none found
      return data && data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error('❌ Error getting campaign state:', error);
      throw error;
    }
  }

  /**
   * Update character stats from combat stat changes
   */
  async updateCharacterStats(characterId, statChanges) {
    try {
      // Find the player character in the stat changes
      const playerChange = statChanges.find(change => 
        change.character && !change.character.toLowerCase().includes('enemy') && 
        !change.character.toLowerCase().includes('goblin') && 
        !change.character.toLowerCase().includes('orc') &&
        !change.character.toLowerCase().includes('dragon')
      );

      if (playerChange) {
        const updateData = {};
        
        // Map stat changes to database fields
        if (playerChange.stats.hp) {
          const [current, max] = playerChange.stats.hp.split('/').map(v => parseInt(v.trim()));
          if (!isNaN(current)) updateData.hit_points_current = current;
          if (!isNaN(max)) updateData.hit_points_max = max;
        }
        
        if (playerChange.stats.stress) {
          const [current, max] = playerChange.stats.stress.split('/').map(v => parseInt(v.trim()));
          if (!isNaN(current)) updateData.stress_current = current;
          if (!isNaN(max)) updateData.stress_max = max;
        }
        
        if (playerChange.stats.hope) {
          const hope = parseInt(playerChange.stats.hope);
          if (!isNaN(hope)) updateData.hope_tokens = hope;
        }
        
        if (playerChange.stats.fear) {
          const fear = parseInt(playerChange.stats.fear);
          if (!isNaN(fear)) updateData.fear_tokens = fear;
        }

        // Update character in database
        if (Object.keys(updateData).length > 0) {
          const { error } = await this.supabase
            .from('characters')
            .update(updateData)
            .eq('id', characterId);

          if (error) {
            console.error('❌ Error updating character stats:', error);
            throw error;
          }

          console.log('✅ Character stats updated:', updateData);
        }
      }

      // Store combat log for all stat changes
      const combatLog = {
        character_id: characterId,
        stat_changes: statChanges,
        timestamp: new Date().toISOString()
      };

      const { error: logError } = await this.supabase
        .from('combat_logs')
        .insert([combatLog]);

      if (logError) {
        console.warn('⚠️ Could not log combat stats:', logError);
      }

    } catch (error) {
      console.error('❌ Error updating character stats:', error);
      throw error;
    }
  }

  /**
   * Get character data by session ID
   */
  async getCharacterBySessionId(sessionId) {
    try {
      console.log('🔍 Fetching character for session:', sessionId);
      
      // First get the campaign state to find the character
      const campaignState = await this.getCampaignState(sessionId);
      if (!campaignState) {
        console.log('❌ No campaign state found for session:', sessionId);
        return null;
      }

      // Get campaign to find the character
      const campaign = await this.getCampaign(campaignState.campaign_id);
      if (!campaign) {
        console.log('❌ No campaign found for campaign state');
        return null;
      }

      // Find the character associated with this campaign
      // Since campaigns don't have a direct character_id, we need to find the character
      // that was created for this session by looking at the most recent character
      // associated with this campaign through campaign_players table
      const { data: campaignPlayer, error: playerError } = await this.supabase
        .from('campaign_players')
        .select('character_id')
        .eq('campaign_id', campaign.id)
        .order('joined_at', { ascending: false })
        .limit(1)
        .single();

      if (playerError || !campaignPlayer) {
        console.log('❌ No campaign player found, trying direct character lookup');
        // Fallback: get the most recent character (this is a temporary solution)
        const { data: characterData, error } = await this.supabase
          .from('characters')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (error) {
          console.error('❌ Error fetching character by session:', error);
          return null;
        }

        console.log('✅ Character fetched for session (fallback):', sessionId);
        return characterData;
      }

      // Get the character from the campaign player
      const { data: characterData, error } = await this.supabase
        .from('characters')
        .select(`
          *,
          character_inventory (
            *,
            items (*)
          )
        `)
        .eq('id', campaignPlayer.character_id)
        .single();

      if (error) {
        console.error('❌ Error fetching character by session:', error);
        return null;
      }

      console.log('✅ Character fetched for session:', sessionId);
      return characterData;
    } catch (error) {
      console.error('❌ SupabaseStorage.getCharacterBySessionId error:', error);
      return null;
    }
  }

  /**
   * Get character inventory by session ID
   */
  async getCharacterInventoryBySessionId(sessionId) {
    try {
      console.log('🔍 Fetching inventory for session:', sessionId);
      
      const character = await this.getCharacterBySessionId(sessionId);
      if (!character) {
        console.log('❌ No character found for session:', sessionId);
        return { inventory: [], equipped: {} };
      }

      // Create inventory based on character equipment with database lookups
      const inventoryItems = [];
      
      // Helper function to fetch item details from database
      const fetchItemDetails = async (itemName, itemType) => {
        try {
          // First try exact match
          let { data: item, error } = await this.supabase
            .from('items')
            .select('*')
            .eq('name', itemName)
            .single();
          
          // If not found, try partial match
          if (error || !item) {
            console.log(`⚠️ Exact match not found for "${itemName}", trying partial match...`);
            const { data: items, error: searchError } = await this.supabase
              .from('items')
              .select('*')
              .ilike('name', `%${itemName}%`);
            
            if (!searchError && items && items.length > 0) {
              item = items[0]; // Use first match
              console.log(`✅ Found partial match: "${item.name}" for "${itemName}"`);
            }
          }
          
          if (error || !item) {
            console.log(`⚠️ Item "${itemName}" not found in database, using enhanced fallback`);
            return {
              name: itemName,
              type: itemType,
              description: getEnhancedItemDescription(itemName, itemType),
              properties: getEnhancedItemProperties(itemName, itemType)
            };
          }
          
          return item;
        } catch (err) {
          console.log(`⚠️ Error fetching item "${itemName}":`, err.message);
          return {
            name: itemName,
            type: itemType,
            description: getEnhancedItemDescription(itemName, itemType),
            properties: getEnhancedItemProperties(itemName, itemType)
          };
        }
      };

      // Helper function to generate enhanced item descriptions
      const getEnhancedItemDescription = (itemName, itemType) => {
        const descriptions = {
          'Battleaxe': 'A heavy two-handed axe designed for devastating melee combat.',
          'Chainmail Armor': 'Heavy metal armor that provides excellent protection but limits mobility.',
          'Torch': 'A simple torch that provides light in dark areas.',
          'Rope': 'Strong rope useful for climbing, binding, or other tasks.',
          'Health Potion': 'A magical potion that restores health when consumed.',
          'Sharpening Stone': 'A stone used to maintain the sharpness of blades.'
        };
        return descriptions[itemName] || `${itemType} item`;
      };

      // Helper function to generate enhanced item properties
      const getEnhancedItemProperties = (itemName, itemType) => {
        const properties = {
          'Battleaxe': {
            'Trait': 'Strength',
            'Range': 'Melee',
            'Damage': 'd10+3 phy',
            'Burden': 'Two-Handed',
            'Tier': 1
          },
          'Chainmail Armor': {
            'Base_Score': 6,
            'Tier': 1,
            'Feature': {
              'Feature_Name': 'Heavy',
              'Effect': '−1 to Evasion'
            }
          },
          'Torch': {
            'Tier': 0,
            'Feature': {
              'Feature_Name': 'Light',
              'Effect': 'Provides light in a 20-foot radius'
            }
          },
          'Rope': {
            'Tier': 0,
            'Feature': {
              'Feature_Name': 'Utility',
              'Effect': 'Useful for climbing and binding'
            }
          },
          'Health Potion': {
            'Tier': 1,
            'Feature': {
              'Feature_Name': 'Healing',
              'Effect': 'Restores 1d4+1 hit points'
            }
          },
          'Sharpening Stone': {
            'Tier': 0,
            'Feature': {
              'Feature_Name': 'Maintenance',
              'Effect': 'Keeps blades sharp and effective'
            }
          }
        };
        return properties[itemName] || {};
      };
      
      // Add primary weapon if available
      if (character.primary_weapon) {
        const weaponDetails = await fetchItemDetails(character.primary_weapon, 'primary_weapon');
        inventoryItems.push({
          id: 'primary_weapon',
          name: weaponDetails.name,
          type: weaponDetails.type,
          description: weaponDetails.description,
          properties: weaponDetails.properties,
          quantity: 1
        });
      }
      
      // Add armor if available
      if (character.armor) {
        const armorDetails = await fetchItemDetails(character.armor, 'armor');
        inventoryItems.push({
          id: 'armor',
          name: armorDetails.name,
          type: armorDetails.type,
          description: armorDetails.description,
          properties: armorDetails.properties,
          quantity: 1
        });
      }
      
      // Add accessories if available
      if (character.accessories) {
        const accessories = character.accessories.split(',').map(item => item.trim());
        for (let index = 0; index < accessories.length; index++) {
          const item = accessories[index];
          if (item) {
            // Handle special cases for common items
            let itemName = item;
            let itemType = 'item';
            
            if (item.toLowerCase().includes('rope')) {
              itemName = 'Rope';
              itemType = 'utility';
            } else if (item.toLowerCase().includes('potion')) {
              itemName = 'Health Potion';
              itemType = 'consumable';
            } else if (item.toLowerCase().includes('torch')) {
              itemName = 'Torch';
              itemType = 'tool';
            } else if (item.toLowerCase().includes('stone')) {
              itemName = 'Sharpening Stone';
              itemType = 'tool';
            }
            
            const accessoryDetails = await fetchItemDetails(itemName, itemType);
            inventoryItems.push({
              id: `accessory_${index}`,
              name: accessoryDetails.name,
              type: accessoryDetails.type,
              description: accessoryDetails.description,
              properties: accessoryDetails.properties,
              quantity: 1
            });
          }
        }
      }

      // Process equipped items
      const equipped = {
        primary_weapon: inventoryItems.find(item => item.id === 'primary_weapon') || null,
        secondary_weapon: null, // Not implemented in current schema
        armor: inventoryItems.find(item => item.id === 'armor') || null
      };

      console.log('✅ Inventory fetched for session:', sessionId);
      return { inventory: inventoryItems, equipped };
    } catch (error) {
      console.error('❌ SupabaseStorage.getCharacterInventoryBySessionId error:', error);
      return { inventory: [], equipped: {} };
    }
  }

  /**
   * Get character stats by session ID
   */
  async getCharacterStatsBySessionId(sessionId) {
    try {
      console.log('🔍 Fetching character stats for session:', sessionId);
      
      const character = await this.getCharacterBySessionId(sessionId);
      if (!character) {
        console.log('❌ No character found for session:', sessionId);
        return null;
      }

      // Get campaign data
      const campaignState = await this.getCampaignState(sessionId);
      const campaign = campaignState ? await this.getCampaign(campaignState.campaign_id) : null;

      const stats = {
        character: {
          id: character.id,
          name: character.name,
          level: character.level,
          class: character.class,
          ancestry: character.ancestry,
          community: character.community,
          hp: character.hit_points_current,
          maxHp: character.hit_points_max,
          stress: character.stress_current,
          maxStress: character.stress_max,
          hope: character.hope_tokens,
          fear: character.fear_tokens,
          agility: character.agility,
          strength: character.strength,
          finesse: character.finesse,
          instinct: character.instinct,
          presence: character.presence,
          knowledge: character.knowledge,
          domains: character.domains || [],
          experiences: character.experiences || []
        },
        campaign: campaign ? {
          id: campaign.id,
          name: campaign.title,
          current_chapter: campaign.current_chapter,
          total_chapters: campaign.total_chapters,
          story_length: campaign.story_length
        } : null
      };

      console.log('✅ Character stats fetched for session:', sessionId);
      return stats;
    } catch (error) {
      console.error('❌ SupabaseStorage.getCharacterStatsBySessionId error:', error);
      return null;
    }
  }

  /**
   * Store inventory item for a character
   * Note: This method is disabled because the character_inventory table
   * requires item_id references to the items table, not direct item storage
   */
  async storeInventoryItem(sessionId, characterId, itemData) {
    try {
      console.log('🗄️ Skipping inventory item storage (schema mismatch):', itemData);
      console.log('ℹ️ Character inventory table requires item_id references to items table');
      console.log('ℹ️ Direct item storage not supported in current schema');
      
      // Return a mock ID to prevent errors
      return 'inventory-disabled-' + Date.now();
    } catch (error) {
      console.error('❌ SupabaseStorage.storeInventoryItem error:', error);
      throw error;
    }
  }

  async getDomainDetails(domainName) {
    try {
      console.log('🔍 Fetching domain details for:', domainName);

      // Clean the domain name (remove quotes if present)
      const cleanDomainName = domainName.replace(/^["']|["']$/g, '').trim();
      console.log('🔍 Cleaned domain name:', cleanDomainName);

      // First try exact match with cleaned name
      let { data: domain, error } = await this.supabase
        .from('domains')
        .select('*')
        .eq('name', cleanDomainName)
        .single();

      // If not found, try partial match
      if (error || !domain) {
        console.log(`⚠️ Exact match not found for "${cleanDomainName}", trying partial match...`);
        const { data: domains, error: searchError } = await this.supabase
          .from('domains')
          .select('*')
          .ilike('name', `%${cleanDomainName}%`);
        
        if (!searchError && domains && domains.length > 0) {
          domain = domains[0]; // Use first match
          console.log(`✅ Found partial match: "${domain.name}" for "${cleanDomainName}"`);
        }
      }

      if (error || !domain) {
        console.log(`⚠️ Domain "${cleanDomainName}" not found in database, using enhanced fallback`);
        return {
          success: true,
          domain: {
            name: cleanDomainName,
            description: this.getEnhancedDomainDescription(cleanDomainName),
            domain_type: 'Guardian',
            level_requirement: 1,
            effects: this.getEnhancedDomainEffects(cleanDomainName)
          }
        };
      }

      console.log('✅ Domain details fetched for:', cleanDomainName);
      return {
        success: true,
        domain: {
          name: domain.name,
          description: domain.description,
          domain_type: domain.domain_type,
          level_requirement: domain.level_requirement,
          effects: domain.effects
        }
      };
    } catch (error) {
      console.error('❌ SupabaseStorage.getDomainDetails error:', error);
      return { success: false, message: error.message };
    }
  }

  // Helper function to generate enhanced domain descriptions
  getEnhancedDomainDescription(domainName) {
    const descriptions = {
      'Unwavering': 'A defensive stance that allows you to hold your ground against overwhelming odds.',
      'Get Back Up': 'Reduce damage severity when taking Severe damage.',
      'Stand Firm': 'A defensive stance that allows you to hold your ground against overwhelming odds.',
      'Sudden Strike': 'A quick, precise attack that catches enemies off guard.',
      'Guardian\'s Resolve': 'Channel your protective instincts to bolster your defenses.',
      'Swift Retribution': 'Strike back with speed and precision when attacked.'
    };
    return descriptions[domainName] || `A ${domainName} domain ability.`;
  }

  // Helper function to generate enhanced domain effects
  getEnhancedDomainEffects(domainName) {
    const effects = {
      'Unwavering': {
        'Effect': 'When you take the Defend action, you gain +2 to your Armor Score until the start of your next turn.',
        'Cost': '1 Hope'
      },
      'Get Back Up': {
        'Effect': 'Reduce severity by one threshold when taking Severe damage.',
        'Cost': 'Mark a Stress'
      },
      'Stand Firm': {
        'Effect': 'When you take the Defend action, you gain +2 to your Armor Score until the start of your next turn.',
        'Cost': '1 Hope'
      },
      'Sudden Strike': {
        'Effect': 'When you make an attack, you can spend 1 Hope to add +2 to your attack roll.',
        'Cost': '1 Hope'
      },
      'Guardian\'s Resolve': {
        'Effect': 'When an ally within 5 feet takes damage, you can spend 1 Hope to reduce that damage by 2.',
        'Cost': '1 Hope'
      },
      'Swift Retribution': {
        'Effect': 'When you are hit by an attack, you can spend 1 Hope to make an immediate counterattack.',
        'Cost': '1 Hope'
      }
    };
    return effects[domainName] || { 'Effect': 'A powerful domain ability.', 'Cost': '1 Hope' };
  }
}

module.exports = SupabaseStorage;
