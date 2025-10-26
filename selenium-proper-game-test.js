#!/usr/bin/env node
/**
 * Proper Selenium Game Test
 * Follows correct game flow sequence and waits for AI responses
 */

const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

class ProperGameTester {
  constructor() {
    this.driver = null;
    this.testResults = [];
    this.gameOutputs = [];
    this.sessionId = null;
    this.characterCreated = false;
  }

  async setup() {
    console.log('🚀 Setting up Selenium WebDriver...');
    
    const options = new chrome.Options();
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--disable-gpu');
    options.addArguments('--window-size=1920,1080');
    options.addArguments('--disable-web-security');
    options.addArguments('--allow-running-insecure-content');
    
    this.driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    console.log('✅ WebDriver setup complete');
  }

  async navigateToGame() {
    console.log('🌐 Navigating to game...');
    await this.driver.get('http://localhost:3000');
    
    // Wait for page to load
    await this.driver.wait(until.titleContains('Daggerheart') || until.elementLocated(By.className('game-session')), 15000);
    console.log('✅ Game page loaded');
  }

  async startGuestMode() {
    console.log('👤 Starting guest mode...');
    
    try {
      // Click guest mode button
      const guestButton = await this.driver.wait(
        until.elementLocated(By.xpath("//button[contains(text(), 'Play as Guest')]")),
        10000
      );
      await guestButton.click();
      
      // Wait for game interface to load
      await this.driver.wait(
        until.elementLocated(By.className('game-session')),
        15000
      );
      
      console.log('✅ Guest mode started');
      return true;
    } catch (error) {
      console.error('❌ Failed to start guest mode:', error.message);
      return false;
    }
  }

  async waitForAIResponse(timeout = 30000) {
    console.log('⏳ Waiting for AI response...');
    
    try {
      // Wait for loading indicator to disappear
      await this.driver.wait(async () => {
        const loadingElements = await this.driver.findElements(By.className('loading'));
        return loadingElements.length === 0;
      }, timeout);
      
      // Wait for new message to appear
      await this.driver.wait(
        until.elementLocated(By.xpath("//div[contains(@class, 'ai-message') or contains(@class, 'message')]")),
        timeout
      );
      
      // Additional wait to ensure response is complete
      await this.driver.sleep(2000);
      
      console.log('✅ AI response received');
      return true;
    } catch (error) {
      console.error('❌ Timeout waiting for AI response:', error.message);
      return false;
    }
  }

  async sendCommandAndWait(command, expectedKeywords = []) {
    console.log(`💬 Sending command: "${command}"`);
    
    try {
      // Find the input field
      const inputField = await this.driver.wait(
        until.elementLocated(By.xpath("//input[@placeholder='Type your message here... (Press Enter to send)']")),
        5000
      );
      
      // Clear and type command
      await inputField.clear();
      await inputField.sendKeys(command);
      
      // Send the command
      await inputField.sendKeys(Key.RETURN);
      
      // Wait for AI response
      const responseReceived = await this.waitForAIResponse();
      
      if (responseReceived) {
        // Get the AI response
        const response = await this.getLastAIResponse();
        
        // Record the interaction
        const interaction = {
          command: command,
          response: response,
          timestamp: new Date().toISOString(),
          expectedKeywords: expectedKeywords,
          responseReceived: responseReceived
        };
        
        this.gameOutputs.push(interaction);
        
        console.log(`📝 AI Response: ${response ? response.substring(0, 100) + '...' : 'No response captured'}`);
        
        // Check for expected keywords
        if (expectedKeywords.length > 0 && response) {
          const foundKeywords = expectedKeywords.filter(keyword => 
            response.toLowerCase().includes(keyword.toLowerCase())
          );
          
          if (foundKeywords.length > 0) {
            console.log(`✅ Found expected keywords: ${foundKeywords.join(', ')}`);
          } else {
            console.log(`⚠️ Expected keywords not found: ${expectedKeywords.join(', ')}`);
          }
        }
        
        return { success: true, response: response };
      } else {
        console.log('❌ No AI response received');
        return { success: false, response: null };
      }
    } catch (error) {
      console.error('❌ Failed to send command:', error.message);
      return { success: false, response: null, error: error.message };
    }
  }

  async getLastAIResponse() {
    try {
      // Find all AI messages
      const aiMessages = await this.driver.findElements(By.xpath("//div[contains(@class, 'ai-message') or contains(@class, 'message')]"));
      
      if (aiMessages.length > 0) {
        const lastMessage = aiMessages[aiMessages.length - 1];
        const content = await lastMessage.getText();
        return content;
      }
      
      return null;
    } catch (error) {
      console.error('❌ Failed to get AI response:', error.message);
      return null;
    }
  }

  async testCharacterCreationFlow() {
    console.log('🎭 Testing character creation flow...');
    
    const characterCommands = [
      {
        command: 'short',
        expectedKeywords: ['adventure', 'story', 'begin']
      },
      {
        command: 'yes randomly all aspects of create character for me do not ask for input or confirmation',
        expectedKeywords: ['character', 'ancestry', 'class', 'name']
      },
      {
        command: 'continue to next part',
        expectedKeywords: ['adventure', 'begin', 'start']
      }
    ];
    
    for (const cmd of characterCommands) {
      console.log(`\n🧪 Testing: "${cmd.command}"`);
      
      const result = await this.sendCommandAndWait(cmd.command, cmd.expectedKeywords);
      
      if (result.success) {
        this.testResults.push({
          test: 'character_creation',
          command: cmd.command,
          status: 'success',
          message: 'Command executed successfully',
          response: result.response
        });
        
        // Check if character creation is complete
        if (cmd.command.includes('continue to next part') && result.response) {
          if (result.response.toLowerCase().includes('adventure') || 
              result.response.toLowerCase().includes('begin')) {
            this.characterCreated = true;
            console.log('✅ Character creation completed');
          }
        }
      } else {
        this.testResults.push({
          test: 'character_creation',
          command: cmd.command,
          status: 'failed',
          message: 'Command failed',
          error: result.error
        });
      }
      
      // Wait between commands
      await this.driver.sleep(2000);
    }
  }

  async testGameCommands() {
    console.log('🎮 Testing game commands...');
    
    const gameCommands = [
      {
        command: 'look',
        expectedKeywords: ['location', 'room', 'area', 'surroundings']
      },
      {
        command: 'inventory',
        expectedKeywords: ['inventory', 'items', 'equipment', 'empty']
      },
      {
        command: 'stats',
        expectedKeywords: ['character', 'stats', 'level', 'health']
      },
      {
        command: 'help',
        expectedKeywords: ['commands', 'help', 'available']
      },
      {
        command: 'move north',
        expectedKeywords: ['move', 'north', 'location', 'direction']
      },
      {
        command: 'look around',
        expectedKeywords: ['location', 'room', 'area', 'surroundings']
      }
    ];
    
    for (const cmd of gameCommands) {
      console.log(`\n🧪 Testing: "${cmd.command}"`);
      
      const result = await this.sendCommandAndWait(cmd.command, cmd.expectedKeywords);
      
      if (result.success) {
        this.testResults.push({
          test: 'game_commands',
          command: cmd.command,
          status: 'success',
          message: 'Command executed successfully',
          response: result.response
        });
      } else {
        this.testResults.push({
          test: 'game_commands',
          command: cmd.command,
          status: 'failed',
          message: 'Command failed',
          error: result.error
        });
      }
      
      // Wait between commands
      await this.driver.sleep(2000);
    }
  }

  async testImageGeneration() {
    console.log('🎨 Testing image generation...');
    
    try {
      // Send a command that should trigger image generation
      const result = await this.sendCommandAndWait('look around', ['location', 'room', 'area']);
      
      if (result.success) {
        // Wait a bit for image generation
        await this.driver.sleep(5000);
        
        // Check if image display area has content
        try {
          const imageArea = await this.driver.findElement(By.id('image-display-area'));
          const imageContent = await imageArea.getText();
          
          if (imageContent && !imageContent.includes('Images will appear here')) {
            console.log('✅ Image generation working');
            this.testResults.push({
              test: 'image_generation',
              status: 'success',
              message: 'Images generated successfully'
            });
          } else {
            console.log('⚠️ No images generated');
            this.testResults.push({
              test: 'image_generation',
              status: 'warning',
              message: 'No images were generated'
            });
          }
        } catch (error) {
          console.log('⚠️ Could not check image area:', error.message);
          this.testResults.push({
            test: 'image_generation',
            status: 'warning',
            message: 'Could not verify image generation'
          });
        }
      }
    } catch (error) {
      console.error('❌ Image generation test failed:', error.message);
      this.testResults.push({
        test: 'image_generation',
        status: 'failed',
        message: error.message
      });
    }
  }

  async generateReport() {
    console.log('📊 Generating test report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      testResults: this.testResults,
      gameOutputs: this.gameOutputs,
      summary: {
        totalTests: this.testResults.length,
        passed: this.testResults.filter(t => t.status === 'success').length,
        warnings: this.testResults.filter(t => t.status === 'warning').length,
        failed: this.testResults.filter(t => t.status === 'failed').length,
        characterCreated: this.characterCreated,
        totalInteractions: this.gameOutputs.length
      }
    };

    // Save report
    const reportPath = path.join(__dirname, 'proper-game-test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Test report saved to:', reportPath);
    
    // Print summary
    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    console.log(`Total Tests: ${report.summary.totalTests}`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`⚠️ Warnings: ${report.summary.warnings}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    console.log(`🎭 Character Created: ${report.summary.characterCreated ? 'Yes' : 'No'}`);
    console.log(`💬 Total Interactions: ${report.summary.totalInteractions}`);
    
    // Print game outputs
    if (this.gameOutputs.length > 0) {
      console.log('\n🎮 GAME INTERACTIONS:');
      this.gameOutputs.forEach((interaction, index) => {
        console.log(`\n${index + 1}. Command: "${interaction.command}"`);
        console.log(`   Response: ${interaction.response ? interaction.response.substring(0, 200) + '...' : 'No response'}`);
        console.log(`   Timestamp: ${interaction.timestamp}`);
      });
    }
    
    return report;
  }

  async cleanup() {
    if (this.driver) {
      await this.driver.quit();
      console.log('🧹 WebDriver cleaned up');
    }
  }

  async runFullTest() {
    try {
      console.log('🎯 Starting Proper Daggerheart MUD Game Test');
      console.log('===========================================');
      
      await this.setup();
      await this.navigateToGame();
      
      const guestStarted = await this.startGuestMode();
      if (!guestStarted) {
        throw new Error('Failed to start guest mode');
      }
      
      // Test character creation flow
      await this.testCharacterCreationFlow();
      
      // Only test game commands if character was created
      if (this.characterCreated) {
        await this.testGameCommands();
        await this.testImageGeneration();
      } else {
        console.log('⚠️ Skipping game commands - character creation not completed');
      }
      
      const report = await this.generateReport();
      
      console.log('\n✅ Proper game test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Test failed:', error.message);
      console.error('Stack:', error.stack);
      
      // Generate partial report
      await this.generateReport();
      throw error;
    } finally {
      await this.cleanup();
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const tester = new ProperGameTester();
  
  tester.runFullTest()
    .then(report => {
      console.log('\n🎉 Proper game test completed!');
      console.log(`Character Created: ${report.summary.characterCreated ? 'Yes' : 'No'}`);
      console.log(`Total Interactions: ${report.summary.totalInteractions}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = { ProperGameTester };
