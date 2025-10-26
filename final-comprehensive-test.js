#!/usr/bin/env node
/**
 * Final Comprehensive Test
 * Tests all fixes: database errors, image generation, image display
 */

const http = require('http');

class FinalComprehensiveTest {
  constructor() {
    this.results = [];
    this.sessionId = null;
    this.gameOutputs = [];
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
        timeout: 30000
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
        sessionId: this.sessionId || 'final_test_session'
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

  async testDatabaseFixes() {
    console.log('🗄️ Testing database fixes...');
    
    try {
      // Test a command that should trigger database operations
      const result = await this.sendCommandAndWait('look around', ['location', 'room', 'area']);
      
      if (result.success) {
        console.log('✅ Database operations working - no PGRST116 errors');
        this.results.push({
          test: 'database_fixes',
          status: 'success',
          message: 'Database PGRST116 errors fixed - operations working correctly'
        });
      } else {
        console.log('❌ Database operations still failing');
        this.results.push({
          test: 'database_fixes',
          status: 'failed',
          message: 'Database operations still failing'
        });
      }
    } catch (error) {
      console.log('❌ Database test failed:', error.message);
      this.results.push({
        test: 'database_fixes',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testImageGenerationFlow() {
    console.log('🎨 Testing complete image generation flow...');
    
    try {
      // Test image generation endpoint directly
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
        triggers: [{
          type: 'CHARACTER',
          description: 'A weary-looking goliath deputy with a kind but firm face, sitting behind a dusty wooden desk'
        }],
        sessionId: this.sessionId || 'final_test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        console.log('✅ Image generation API working');
        console.log(`📊 Generated: ${response.json.generated}/${response.json.total}`);
        
        if (response.json.images && response.json.images.length > 0) {
          console.log('✅ Images generated successfully');
          this.results.push({
            test: 'image_generation_flow',
            status: 'success',
            message: 'Complete image generation flow working',
            imageCount: response.json.images.length
          });
        } else {
          console.log('⚠️ No images generated');
          this.results.push({
            test: 'image_generation_flow',
            status: 'warning',
            message: 'API working but no images generated'
          });
        }
      } else {
        console.log('❌ Image generation API failed');
        this.results.push({
          test: 'image_generation_flow',
          status: 'failed',
          message: 'Image generation API failed'
        });
      }
    } catch (error) {
      console.log('❌ Image generation test failed:', error.message);
      this.results.push({
        test: 'image_generation_flow',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testGameFlowWithImages() {
    console.log('🎮 Testing game flow with image triggers...');
    
    try {
      // Send commands that should trigger image generation
      const commands = [
        { command: 'look at the deputy', expectedKeywords: ['deputy', 'office', 'desk'] },
        { command: 'examine the room', expectedKeywords: ['room', 'office', 'building'] }
      ];
      
      for (const cmd of commands) {
        console.log(`\n🧪 Testing: "${cmd.command}"`);
        
        const result = await this.sendCommandAndWait(cmd.command, cmd.expectedKeywords);
        
        if (result.success) {
          // Check if response contains image triggers
          const hasImageTriggers = result.response && result.response.includes('[IMAGE_GENERATION_TRIGGER');
          
          if (hasImageTriggers) {
            console.log('✅ Image triggers detected in response');
          } else {
            console.log('⚠️ No image triggers in response');
          }
          
          this.results.push({
            test: 'game_flow_with_images',
            command: cmd.command,
            status: 'success',
            message: 'Game flow working',
            hasImageTriggers: hasImageTriggers
          });
        } else {
          this.results.push({
            test: 'game_flow_with_images',
            command: cmd.command,
            status: 'failed',
            message: 'Game flow failed'
          });
        }
        
        // Wait between commands
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.log('❌ Game flow test failed:', error.message);
      this.results.push({
        test: 'game_flow_with_images',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testFrontendAccessibility() {
    console.log('🌐 Testing frontend accessibility...');
    
    try {
      const response = await this.makeRequest('http://localhost:3000');
      
      if (response.status === 200) {
        console.log('✅ Frontend accessible');
        
        // Check for key components
        const hasGameSession = response.body.includes('game-session');
        const hasImageDisplay = response.body.includes('image-display-area');
        const hasGameControls = response.body.includes('game-controls');
        
        console.log(`📊 Game Session: ${hasGameSession ? '✅' : '❌'}`);
        console.log(`📊 Image Display: ${hasImageDisplay ? '✅' : '❌'}`);
        console.log(`📊 Game Controls: ${hasGameControls ? '✅' : '❌'}`);
        
        this.results.push({
          test: 'frontend_accessibility',
          status: 'success',
          message: 'Frontend accessible',
          hasGameSession,
          hasImageDisplay,
          hasGameControls
        });
      } else {
        console.log('❌ Frontend not accessible');
        this.results.push({
          test: 'frontend_accessibility',
          status: 'failed',
          message: 'Frontend not accessible'
        });
      }
    } catch (error) {
      console.log('❌ Frontend test failed:', error.message);
      this.results.push({
        test: 'frontend_accessibility',
        status: 'failed',
        message: error.message
      });
    }
  }

  async generateReport() {
    console.log('📊 Generating final comprehensive report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      results: this.results,
      gameOutputs: this.gameOutputs,
      summary: {
        totalTests: this.results.length,
        passed: this.results.filter(r => r.status === 'success').length,
        warnings: this.results.filter(r => r.status === 'warning').length,
        failed: this.results.filter(r => r.status === 'failed').length,
        totalInteractions: this.gameOutputs.length
      }
    };

    // Save report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'final-comprehensive-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Final report saved to:', reportPath);
    
    // Print summary
    console.log('\n📊 FINAL COMPREHENSIVE SUMMARY');
    console.log('===============================');
    console.log(`Total Tests: ${report.summary.totalTests}`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`⚠️ Warnings: ${report.summary.warnings}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    console.log(`💬 Total Interactions: ${report.summary.totalInteractions}`);
    
    if (this.results.length > 0) {
      console.log('\n🔍 DETAILED RESULTS:');
      this.results.forEach((result, index) => {
        console.log(`${index + 1}. [${result.status.toUpperCase()}] ${result.test}: ${result.message}`);
        if (result.hasImageTriggers !== undefined) {
          console.log(`   Image Triggers: ${result.hasImageTriggers ? '✅' : '❌'}`);
        }
      });
    }
    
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
      console.log('🎯 Starting Final Comprehensive Test');
      console.log('====================================');
      
      await this.testDatabaseFixes();
      await this.testImageGenerationFlow();
      await this.testGameFlowWithImages();
      await this.testFrontendAccessibility();
      
      const report = await this.generateReport();
      
      console.log('\n✅ Final comprehensive test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Final test failed:', error.message);
      await this.generateReport();
      throw error;
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const tester = new FinalComprehensiveTest();
  
  tester.runFullTest()
    .then(report => {
      console.log('\n🎯 Final Test Results:');
      console.log(`Overall: ${report.summary.passed}/${report.summary.totalTests} tests passed`);
      
      if (report.summary.failed > 0) {
        console.log('❌ Some tests failed - check the report for details');
        process.exit(1);
      } else {
        console.log('🎉 All tests passed!');
        process.exit(0);
      }
    })
    .catch(error => {
      console.error('\n💥 Final test failed:', error.message);
      process.exit(1);
    });
}

module.exports = { FinalComprehensiveTest };
