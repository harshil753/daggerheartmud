const fs = require('fs');
const path = require('path');

/**
 * Service for automatically seeding new game sessions with Daggerheart rulebook data
 */
class AutoSeeder {
  constructor() {
    this.rulebookPath = path.join(__dirname, '../../supporting_functions/Results/daggerheart rulebook.md');
    this.rulebookContent = null;
    this.loaded = false;
  }

  /**
   * Load the Daggerheart rulebook content
   * @returns {Promise<string>} The rulebook content
   */
  async loadRulebook() {
    if (this.loaded && this.rulebookContent) {
      return this.rulebookContent;
    }

    try {
      console.log('📚 Loading Daggerheart rulebook...');
      const content = fs.readFileSync(this.rulebookPath, 'utf8');
      
      // Clean up the content for better AI processing
      this.rulebookContent = this.cleanRulebookContent(content);
      this.loaded = true;
      
      console.log(`✅ Rulebook loaded: ${this.rulebookContent.length} characters`);
      return this.rulebookContent;
    } catch (error) {
      console.error('❌ Error loading rulebook:', error);
      throw new Error('Failed to load Daggerheart rulebook');
    }
  }

  /**
   * Clean and optimize rulebook content for AI processing
   * @param {string} content - Raw rulebook content
   * @returns {string} Cleaned content
   */
  cleanRulebookContent(content) {
    // Remove excessive whitespace and normalize line breaks
    let cleaned = content
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // Remove page numbers and headers that might interfere
    cleaned = cleaned.replace(/^\s*\d+\s*$/gm, '');
    cleaned = cleaned.replace(/^DAGGERHEART\s*$/gm, '');
    cleaned = cleaned.replace(/^CORE RULEBOOK\s*$/gm, '');

    // Ensure proper section breaks
    cleaned = cleaned.replace(/\n---\n/g, '\n\n---\n\n');

    return cleaned;
  }

  /**
   * Create a seeding prompt for new game sessions
   * @param {string} sessionId - The session ID
   * @returns {Promise<Object>} Seeding prompt and metadata
   */
  async createSeedingPrompt(sessionId) {
    try {
      const rulebookContent = await this.loadRulebook();
      
      const seedingPrompt = `You are now being seeded with the complete Daggerheart Core Rulebook. This is your source of truth for all game mechanics, rules, and content.

**IMPORTANT**: Store this information and reference it throughout the session. When players ask about rules, mechanics, or game content, refer to this stored data.

**DAGGERHEART CORE RULEBOOK:**
${rulebookContent}

**SEEDING COMPLETE**: You now have access to the complete Daggerheart rulebook. Use this information to run the game according to the official rules.`;

      return {
        success: true,
        prompt: seedingPrompt,
        rulebookLength: rulebookContent.length,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Error creating seeding prompt:', error);
      return {
        success: false,
        error: error.message,
        sessionId: sessionId
      };
    }
  }

  /**
   * Check if a session needs seeding
   * @param {string} sessionId - The session ID
   * @returns {boolean} True if session needs seeding
   */
  needsSeeding(sessionId) {
    // This method is now handled by the route-level seededSessions tracking
    // Keeping for backward compatibility
    return true;
  }

  /**
   * Get rulebook statistics
   * @returns {Object} Rulebook statistics
   */
  getRulebookStats() {
    return {
      loaded: this.loaded,
      contentLength: this.rulebookContent ? this.rulebookContent.length : 0,
      path: this.rulebookPath
    };
  }

  /**
   * Extract key sections from rulebook for quick reference
   * @returns {Object} Key sections
   */
  extractKeySections() {
    if (!this.rulebookContent) {
      return null;
    }

    const content = this.rulebookContent;
    
    // Extract key sections using regex patterns
    const sections = {
      characterCreation: this.extractSection(content, /character creation/i),
      combat: this.extractSection(content, /combat/i),
      equipment: this.extractSection(content, /equipment/i),
      magic: this.extractSection(content, /magic|spells/i),
      skills: this.extractSection(content, /skills|abilities/i)
    };

    return sections;
  }

  /**
   * Extract a specific section from the rulebook
   * @param {string} content - The rulebook content
   * @param {RegExp} pattern - Pattern to match section
   * @returns {string} Extracted section
   */
  extractSection(content, pattern) {
    const match = content.match(new RegExp(`(${pattern.source}[\\s\\S]*?)(?=\\n#{1,3}\\s|$)`, 'i'));
    return match ? match[1].trim() : '';
  }
}

module.exports = AutoSeeder;
