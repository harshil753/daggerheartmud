#!/usr/bin/env node
/**
 * Selenium-based automated testing for Daggerheart MUD
 * Tests the complete game flow and identifies issues
 */

const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

class GameTester {
  constructor() {
    this.driver = null;
    this.testResults = [];
    this.backendLogs = [];
    this.frontendResponses = [];
    this.issues = [];
  }

  async setup() {
    console.log('🚀 Setting up Selenium WebDriver...');
    
    const options = new chrome.Options();
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--disable-gpu');
    options.addArguments('--window-size=1920,1080');
    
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
    await this.driver.wait(until.titleContains('Daggerheart'), 10000);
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

  async sendMessage(message) {
    console.log(`💬 Sending message: "${message}"`);
    
    try {
      // Find the input field
      const inputField = await this.driver.wait(
        until.elementLocated(By.xpath("//input[@placeholder='Type your message here... (Press Enter to send)']")),
        5000
      );
      
      // Clear and type message
      await inputField.clear();
      await inputField.sendKeys(message);
      
      // Send the message
      await inputField.sendKeys(Key.RETURN);
      
      // Wait for response (look for loading indicator or response)
      await this.driver.sleep(2000);
      
      // Wait for response to appear
      await this.driver.wait(
        until.elementLocated(By.className('message-content')),
        10000
      );
      
      console.log('✅ Message sent and response received');
      return true;
    } catch (error) {
      console.error('❌ Failed to send message:', error.message);
      return false;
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

  async checkForErrors() {
    try {
      // Check for console errors
      const logs = await this.driver.manage().logs().get('browser');
      const errors = logs.filter(log => log.level.name === 'SEVERE');
      
      if (errors.length > 0) {
        console.log('🚨 Browser errors detected:');
        errors.forEach(error => {
          console.log(`  - ${error.message}`);
          this.issues.push({
            type: 'browser_error',
            message: error.message,
            timestamp: new Date().toISOString()
          });
        });
      }

      // Check for network errors
      const networkLogs = await this.driver.manage().logs().get('performance');
      const networkErrors = networkLogs.filter(log => 
        log.message.includes('error') || log.message.includes('failed')
      );
      
      if (networkErrors.length > 0) {
        console.log('🌐 Network errors detected:');
        networkErrors.forEach(error => {
          console.log(`  - ${error.message}`);
          this.issues.push({
            type: 'network_error',
            message: error.message,
            timestamp: new Date().toISOString()
          });
        });
      }

      return errors.length > 0 || networkErrors.length > 0;
    } catch (error) {
      console.error('❌ Failed to check for errors:', error.message);
      return false;
    }
  }

  async testGameFlow() {
    console.log('🎮 Starting comprehensive game flow test...');
    
    const testCommands = [
      'start game',
      'create character',
      'look around',
      'inventory',
      'stats',
      'help',
      'move north',
      'talk to npc',
      'attack goblin',
      'rest',
      'save game'
    ];

    for (const command of testCommands) {
      console.log(`\n🧪 Testing command: "${command}"`);
      
      const startTime = Date.now();
      
      // Send command
      const sent = await this.sendMessage(command);
      if (!sent) {
        this.issues.push({
          type: 'command_failure',
          command: command,
          message: 'Failed to send command',
          timestamp: new Date().toISOString()
        });
        continue;
      }

      // Get AI response
      const response = await this.getLastAIResponse();
      if (response) {
        this.frontendResponses.push({
          command: command,
          response: response,
          timestamp: new Date().toISOString(),
          responseTime: Date.now() - startTime
        });
        
        console.log(`📝 AI Response: ${response.substring(0, 100)}...`);
      } else {
        this.issues.push({
          type: 'no_response',
          command: command,
          message: 'No AI response received',
          timestamp: new Date().toISOString()
        });
      }

      // Check for errors
      await this.checkForErrors();
      
      // Wait between commands
      await this.driver.sleep(1000);
    }
  }

  async testImageGeneration() {
    console.log('🎨 Testing image generation...');
    
    try {
      // Send a command that should trigger image generation
      await this.sendMessage('look around');
      await this.driver.sleep(3000);
      
      // Check if image display area has content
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
      console.error('❌ Image generation test failed:', error.message);
      this.testResults.push({
        test: 'image_generation',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testDatabaseOperations() {
    console.log('🗄️ Testing database operations...');
    
    try {
      // Test character creation
      await this.sendMessage('create character');
      await this.driver.sleep(2000);
      
      // Check if character data is displayed
      const characterInfo = await this.driver.findElements(By.xpath("//div[contains(text(), 'Character')]"));
      
      if (characterInfo.length > 0) {
        console.log('✅ Character creation working');
        this.testResults.push({
          test: 'character_creation',
          status: 'success',
          message: 'Character created successfully'
        });
      } else {
        console.log('⚠️ Character creation may have issues');
        this.testResults.push({
          test: 'character_creation',
          status: 'warning',
          message: 'Character creation response unclear'
        });
      }
    } catch (error) {
      console.error('❌ Database operations test failed:', error.message);
      this.testResults.push({
        test: 'database_operations',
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
      frontendResponses: this.frontendResponses,
      issues: this.issues,
      summary: {
        totalTests: this.testResults.length,
        passed: this.testResults.filter(t => t.status === 'success').length,
        warnings: this.testResults.filter(t => t.status === 'warning').length,
        failed: this.testResults.filter(t => t.status === 'failed').length,
        totalIssues: this.issues.length
      }
    };

    // Save report to file
    const reportPath = path.join(__dirname, 'test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Test report saved to:', reportPath);
    
    // Print summary
    console.log('\n📊 TEST SUMMARY');
    console.log('================');
    console.log(`Total Tests: ${report.summary.totalTests}`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`⚠️ Warnings: ${report.summary.warnings}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    console.log(`🚨 Issues: ${report.summary.totalIssues}`);
    
    if (this.issues.length > 0) {
      console.log('\n🚨 ISSUES FOUND:');
      this.issues.forEach((issue, index) => {
        console.log(`${index + 1}. [${issue.type}] ${issue.message}`);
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
      console.log('🎯 Starting Daggerheart MUD Automated Test');
      console.log('==========================================');
      
      await this.setup();
      await this.navigateToGame();
      
      const guestStarted = await this.startGuestMode();
      if (!guestStarted) {
        throw new Error('Failed to start guest mode');
      }
      
      await this.testGameFlow();
      await this.testImageGeneration();
      await this.testDatabaseOperations();
      
      const report = await this.generateReport();
      
      console.log('\n✅ Test completed successfully!');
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
  const tester = new GameTester();
  
  tester.runFullTest()
    .then(report => {
      console.log('\n🎉 All tests completed!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = { GameTester };
