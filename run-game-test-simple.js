#!/usr/bin/env node
/**
 * Simple Game Test Runner
 * Tests the game flow without Selenium dependencies
 */

const http = require('http');

class SimpleGameTestRunner {
  constructor() {
    this.testResults = [];
    this.gameOutputs = [];
    this.sessionId = null;
    this.characterCreated = false;
  }

  async makeRequest(url, data = null) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const options = {
        hostname: urlObj.hostname,
        port: urlObj.port,
        path: urlObj.pathname,
        method: data ? 'POST' : 'GET',
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
      };

      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            const result = {
              status: res.statusCode,
              headers: res.headers,
              body: body,
              json: null
            };
            
            // Try to parse JSON
            try {
              result.json = JSON.parse(body);
            } catch (e) {
              // Not JSON, that's okay
            }
            
            resolve(result);
          } catch (error) {
            reject(error);
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.on('error', (err) => {
        reject(err);
      });
      
      if (data) {
        req.write(JSON.stringify(data));
      }
      
      req.end();
    });
  }

  async sendCommandAndWait(command, expectedKeywords = []) {
    console.log(`💬 Sending command: "${command}"`);
    
    try {
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
        message: command,
        sessionId: this.sessionId || 'test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        const aiResponse = response.json.response;
        
        // Record the interaction
        const interaction = {
          command: command,
          response: aiResponse,
          timestamp: new Date().toISOString(),
          expectedKeywords: expectedKeywords,
          responseReceived: true
        };
        
        this.gameOutputs.push(interaction);
        
        console.log(`📝 AI Response: ${aiResponse ? aiResponse.substring(0, 200) + '...' : 'No response captured'}`);
        
        // Check for expected keywords
        if (expectedKeywords.length > 0 && aiResponse) {
          const foundKeywords = expectedKeywords.filter(keyword => 
            aiResponse.toLowerCase().includes(keyword.toLowerCase())
          );
          
          if (foundKeywords.length > 0) {
            console.log(`✅ Found expected keywords: ${foundKeywords.join(', ')}`);
          } else {
            console.log(`⚠️ Expected keywords not found: ${expectedKeywords.join(', ')}`);
          }
        }
        
        // Store session ID if provided
        if (response.json.sessionId) {
          this.sessionId = response.json.sessionId;
        }
        
        return { success: true, response: aiResponse };
      } else {
        console.log(`❌ Command failed with status ${response.status}`);
        return { success: false, response: null };
      }
    } catch (error) {
      console.error('❌ Command failed:', error.message);
      return { success: false, response: null, error: error.message };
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
              result.response.toLowerCase().includes('begin') ||
              result.response.includes('[LOCATION]') ||
              result.response.includes('[DESCRIPTION]')) {
            this.characterCreated = true;
            console.log('✅ Character creation completed - adventure has begun');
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
      await new Promise(resolve => setTimeout(resolve, 2000));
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
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  async testImageGeneration() {
    console.log('🎨 Testing image generation...');
    
    try {
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
        triggers: [{
          type: 'CHARACTER',
          description: 'A brave warrior with a sword and shield'
        }],
        sessionId: this.sessionId || 'test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        console.log('✅ Image generation API responding');
        this.testResults.push({
          test: 'image_generation',
          status: 'success',
          message: 'Image generation API working'
        });
      } else {
        console.log('⚠️ Image generation API responding but may have issues');
        this.testResults.push({
          test: 'image_generation',
          status: 'warning',
          message: 'Image generation API responding but may have issues'
        });
      }
    } catch (error) {
      console.log('❌ Image generation failed:', error.message);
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
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'simple-game-test-report.json');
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
        console.log(`   Response: ${interaction.response ? interaction.response.substring(0, 300) + '...' : 'No response'}`);
        console.log(`   Timestamp: ${interaction.timestamp}`);
      });
    }
    
    return report;
  }

  async runFullTest() {
    try {
      console.log('🎯 Starting Simple Daggerheart MUD Game Test');
      console.log('============================================');
      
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
      
      console.log('\n✅ Simple game test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Test failed:', error.message);
      await this.generateReport();
      throw error;
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const tester = new SimpleGameTestRunner();
  
  tester.runFullTest()
    .then(report => {
      console.log('\n🎉 Simple game test completed!');
      console.log(`Character Created: ${report.summary.characterCreated ? 'Yes' : 'No'}`);
      console.log(`Total Interactions: ${report.summary.totalInteractions}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = { SimpleGameTestRunner };
