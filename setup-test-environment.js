#!/usr/bin/env node
/**
 * Setup script for test environment
 * Installs required dependencies and sets up test environment
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class TestEnvironmentSetup {
  constructor() {
    this.dependencies = [
      'selenium-webdriver',
      'chromedriver'
    ];
  }

  async installDependencies() {
    console.log('📦 Installing test dependencies...');
    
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

  async createTestScripts() {
    console.log('📝 Creating test scripts...');
    
    const scripts = {
      'test': 'node selenium-game-test.js',
      'test:comprehensive': 'node run-comprehensive-test.js',
      'test:monitor': 'node backend-log-monitor.js'
    };
    
    const packageJson = {
      name: 'daggerheart-selenium-tests',
      version: '1.0.0',
      description: 'Selenium tests for Daggerheart MUD',
      scripts,
      dependencies: {}
    };
    
    // Add dependencies to package.json
    this.dependencies.forEach(dep => {
      packageJson.dependencies[dep] = 'latest';
    });
    
    fs.writeFileSync(
      path.join(__dirname, 'package.json'),
      JSON.stringify(packageJson, null, 2)
    );
    
    console.log('✅ Test scripts created');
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
        console.log(`   Please start the ${server.name.toLowerCase()} server before running tests`);
      }
    }
  }

  async setup() {
    try {
      console.log('🚀 Setting up Daggerheart MUD test environment');
      console.log('==============================================');
      
      await this.installDependencies();
      await this.createTestScripts();
      await this.checkServers();
      
      console.log('\n✅ Test environment setup complete!');
      console.log('\n📋 Available commands:');
      console.log('  npm run test              - Run Selenium tests');
      console.log('  npm run test:comprehensive - Run comprehensive tests');
      console.log('  npm run test:monitor      - Monitor backend logs');
      console.log('\n🎯 To run the comprehensive test:');
      console.log('  node run-comprehensive-test.js');
      
    } catch (error) {
      console.error('❌ Setup failed:', error.message);
      process.exit(1);
    }
  }
}

// Run setup if this script is executed directly
if (require.main === module) {
  const setup = new TestEnvironmentSetup();
  setup.setup();
}

module.exports = { TestEnvironmentSetup };
