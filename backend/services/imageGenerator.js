const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

/**
 * Service for generating images using Gemini Flash model
 */
class ImageGenerator {
  constructor() {
    console.log('🔧 ImageGenerator: Initializing with API key:', process.env.GEMINI_API_KEY ? 'Present' : 'Missing');
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log('🔧 ImageGenerator: AI instance created:', typeof this.ai);
    console.log('🔧 ImageGenerator: getGenerativeModel method:', typeof this.ai.getGenerativeModel);
  }

  /**
   * Parse IMAGE_GENERATION_TRIGGER tags from AI response
   * @param {string} content - The AI response content
   * @returns {Array} Array of parsed image generation triggers
   */
  parseImageTriggers(content) {
    const imageTriggerRegex = /\[IMAGE_GENERATION_TRIGGER\s*\|\s*Type:\s*([^|]+)\s*\|\s*Description:\s*([^\]]+)\]/g;
    const triggers = [];
    let match;

    while ((match = imageTriggerRegex.exec(content)) !== null) {
      triggers.push({
        type: match[1].trim(),
        description: match[2].trim(),
        fullMatch: match[0]
      });
    }

    return triggers;
  }

  /**
   * Generate image using Gemini Flash model
   * @param {Object} trigger - The parsed image trigger
   * @returns {Promise<Object>} Generated image data
   */
  async generateImage(trigger) {
    try {
      console.log('🎨 Generating image for trigger:', trigger);

      // Create a detailed prompt for image generation
      const imagePrompt = this.buildImagePrompt(trigger);

      // Generate image using Gemini Flash Image model with correct API
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: imagePrompt,
        config: {
          responseModalities: ["TEXT", "IMAGE"],
        }
      });
      
      // Check if response has candidates and content
      if (!response.candidates || response.candidates.length === 0) {
        throw new Error('No candidates returned from Gemini');
      }

      const candidate = response.candidates[0];
      if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
        throw new Error('No content parts returned from Gemini');
      }

      // Look for image data in the response parts
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          console.log('🎨 Found image data in response!');
          return {
            success: true,
            imageData: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
            trigger: trigger
          };
        }
      }

      // If no image data found, log the response structure and use placeholder
      console.log('🔍 Gemini response structure:', JSON.stringify({
        candidates: response.candidates.length,
        content: candidate.content ? 'exists' : 'missing',
        parts: candidate.content?.parts?.length || 0,
        partsTypes: candidate.content?.parts?.map(part => Object.keys(part)) || 'none'
      }, null, 2));
      
      console.log('⚠️ No image data found in response. Using placeholder.');
      return {
        success: true,
        imageData: this.generatePlaceholderImage(trigger),
        mimeType: 'image/png',
        trigger: trigger,
        isPlaceholder: true
      };
    } catch (error) {
      console.error('❌ Error generating image:', error);
      console.error('❌ Error details:', {
        message: error.message,
        stack: error.stack,
        trigger: trigger
      });
      return {
        success: false,
        error: error.message,
        trigger: trigger
      };
    }
  }

  /**
   * Generate a placeholder image as base64
   * @param {Object} trigger - The image generation trigger
   * @returns {string} Base64 encoded placeholder image
   */
  generatePlaceholderImage(trigger) {
    // Create a simple SVG placeholder
    const svg = `
      <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="300" fill="#2a2a2a" stroke="#444" stroke-width="2"/>
        <text x="200" y="120" text-anchor="middle" fill="#fff" font-family="Arial" font-size="16">
          ${trigger.type.toUpperCase()}
        </text>
        <text x="200" y="150" text-anchor="middle" fill="#ccc" font-family="Arial" font-size="12">
          ${trigger.description}
        </text>
        <text x="200" y="180" text-anchor="middle" fill="#888" font-family="Arial" font-size="10">
          Image Generation Placeholder
        </text>
      </svg>
    `;
    
    // Convert SVG to base64
    const base64 = Buffer.from(svg).toString('base64');
    return base64;
  }

  /**
   * Build detailed prompt for image generation
   * @param {Object} trigger - The parsed image trigger
   * @returns {string} Detailed image generation prompt
   */
  buildImagePrompt(trigger) {
    const basePrompt = `Generate a high-quality, detailed image for a Daggerheart tabletop RPG game. `;
    
    let typeSpecificPrompt = '';
    switch (trigger.type.toLowerCase()) {
      case 'character':
        typeSpecificPrompt = `Create a detailed character portrait showing their appearance, equipment, and personality. `;
        break;
      case 'creature':
        typeSpecificPrompt = `Create a detailed creature or monster illustration showing its appearance, size, and threatening nature. `;
        break;
      case 'location':
        typeSpecificPrompt = `Create a detailed environmental illustration showing the location, atmosphere, and key features. `;
        break;
      case 'item':
        typeSpecificPrompt = `Create a detailed item illustration showing the object, its details, and any magical properties. `;
        break;
      case 'scene':
        typeSpecificPrompt = `Create a detailed scene illustration showing the action, characters, and environment. `;
        break;
      default:
        typeSpecificPrompt = `Create a detailed illustration showing the subject matter. `;
    }

    const stylePrompt = `Style: Fantasy art, detailed, atmospheric, suitable for a tabletop RPG. `;
    const qualityPrompt = `Quality: High resolution, clear details, good lighting, professional artwork. `;

    return `${basePrompt}${typeSpecificPrompt}${stylePrompt}${qualityPrompt}Description: ${trigger.description}`;
  }

  /**
   * Process AI response and generate images for any IMAGE_GENERATION_TRIGGER tags
   * @param {string} content - The AI response content
   * @returns {Promise<Object>} Processed content with image data
   */
  async processImageTriggers(content) {
    const triggers = this.parseImageTriggers(content);
    
    if (triggers.length === 0) {
      return {
        content: content,
        images: []
      };
    }

    console.log(`🎨 Found ${triggers.length} image generation triggers`);

    const imageResults = [];
    const processedContent = content;

    // Generate images for each trigger
    for (const trigger of triggers) {
      try {
        const imageResult = await this.generateImage(trigger);
        imageResults.push(imageResult);
      } catch (error) {
        console.error('❌ Error processing image trigger:', error);
        imageResults.push({
          success: false,
          error: error.message,
          trigger: trigger
        });
      }
    }

    return {
      content: processedContent,
      images: imageResults,
      hasImages: imageResults.some(result => result.success)
    };
  }

  /**
   * Scale image data for terminal display
   * @param {string} imageData - Base64 image data
   * @param {string} mimeType - Image MIME type
   * @param {Object} options - Scaling options
   * @returns {Promise<Object>} Scaled image data
   */
  async scaleImageForTerminal(imageData, mimeType, options = {}) {
    const {
      maxWidth = 400,
      maxHeight = 300,
      quality = 0.8
    } = options;

    try {
      // For now, return the original image data
      // In a full implementation, you would use a library like sharp to resize
      return {
        success: true,
        imageData: imageData,
        mimeType: mimeType,
        scaled: false,
        originalSize: 'unknown'
      };
    } catch (error) {
      console.error('❌ Error scaling image:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = ImageGenerator;

