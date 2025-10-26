#!/usr/bin/env node
/**
 * Setup and run proper Selenium test
 * Installs dependencies and runs the game test
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class TestSetupAndRunner {
  constructor() {
    this.dependencies = [
      'selenium-webdriver',
      'chromedriver'
    ];
  }

  async checkServers() {
    console.log('🔍 Checking server availability...');
    
    const servers = [
      { name: 'Frontend (3000)', url: 'http://localhost:3000' },
      { name: 'Backend (3001)', url: 'http://localhost:3001' }
    ];
    
    for (const server of servers) {
      try {
        const response = await fetch(server.url);
        if (response.ok) {
          console.log(`✅ ${server.name}: Available`);
        } else {
          console.log(`⚠️ ${server.name}: Responding but with issues (${response.status})`);
        }
      } catch (error) {
        console.log(`❌ ${server.name}: Not available - ${error.message}`);
        throw new Error(`${server.name} is not available`);
      }
    }
    
    console.log('✅ All servers are available');
  }

  async installDependencies() {
    console.log('📦 Installing Selenium dependencies...');
    
    for (const dep of this.dependencies) {
      console.log(`Installing ${dep}...`);
      
      await new Promise((resolve, reject) => {
        const install = spawn('npm', ['install', dep], {
          stdio: 'inherit',
          cwd: __dirname
        });
        
        install.on('close', (code) => {
          if (code === 0) {
            console.log(`✅ ${dep} installed successfully`);
            resolve();
          } else {
            console.log(`❌ Failed to install ${dep}`);
            reject(new Error(`Failed to install ${dep}`));
          }
        });
      });
    }
    
    console.log('✅ All dependencies installed');
  }

  async runProperTest() {
    console.log('🎮 Running proper game test...');
    
    return new Promise((resolve, reject) => {
      const test = spawn('node', ['selenium-proper-game-test.js'], {
        stdio: 'inherit',
        cwd: __dirname
      });
      
      test.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Proper game test completed successfully');
          resolve();
        } else {
          console.log('❌ Proper game test failed');
          reject(new Error('Test failed with exit code ' + code));
        }
      });
    });
  }

  async setupAndRun() {
    try {
      console.log('🚀 Setting up and running proper game test');
      console.log('============================================');
      
      // Check servers
      await this.checkServers();
      
      // Install dependencies
      try {
        await this.installDependencies();
      } catch (error) {
        console.log('⚠️ Dependency installation failed, trying to continue...');
      }
      
      // Run the test
      await this.runProperTest();
      
      console.log('\n🎉 Setup and test completed successfully!');
      
    } catch (error) {
      console.error('❌ Setup and test failed:', error.message);
      process.exit(1);
    }
  }
}

// Run if this script is executed directly
if (require.main === module) {
  const runner = new TestSetupAndRunner();
  runner.setupAndRun();
}

module.exports = { TestSetupAndRunner };
