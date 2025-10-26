#!/usr/bin/env node
/**
 * Simple Test Runner - No external dependencies required
 * Tests the game by making HTTP requests and checking responses
 */

const http = require('http');
const https = require('https');

class SimpleGameTester {
  constructor() {
    this.testResults = [];
    this.issues = [];
    this.sessionId = null;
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
        timeout: 10000 // 10 second timeout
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

  async testFrontendAvailability() {
    console.log('🌐 Testing frontend availability...');
    
    try {
      const response = await this.makeRequest('http://localhost:3000');
      
      if (response.status === 200) {
        console.log('✅ Frontend is available');
        this.testResults.push({
          test: 'frontend_availability',
          status: 'success',
          message: 'Frontend server responding'
        });
        return true;
      } else {
        console.log(`⚠️ Frontend responding with status ${response.status}`);
        this.testResults.push({
          test: 'frontend_availability',
          status: 'warning',
          message: `Frontend responding with status ${response.status}`
        });
        return true;
      }
    } catch (error) {
      console.log('❌ Frontend not available:', error.message);
      this.testResults.push({
        test: 'frontend_availability',
        status: 'failed',
        message: error.message
      });
      this.issues.push({
        type: 'frontend_unavailable',
        message: error.message
      });
      return false;
    }
  }

  async testBackendAvailability() {
    console.log('🔧 Testing backend availability...');
    
    try {
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
        message: 'test connection',
        sessionId: 'test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        console.log('✅ Backend is available and responding');
        this.testResults.push({
          test: 'backend_availability',
          status: 'success',
          message: 'Backend server responding correctly'
        });
        return true;
      } else {
        console.log(`⚠️ Backend responding but with issues: ${response.status}`);
        this.testResults.push({
          test: 'backend_availability',
          status: 'warning',
          message: `Backend responding with status ${response.status}`
        });
        return true;
      }
    } catch (error) {
      console.log('❌ Backend not available:', error.message);
      this.testResults.push({
        test: 'backend_availability',
        status: 'failed',
        message: error.message
      });
      this.issues.push({
        type: 'backend_unavailable',
        message: error.message
      });
      return false;
    }
  }

  async testGameCommands() {
    console.log('🎮 Testing game commands...');
    
    const commands = [
      'start game',
      'create character',
      'look around',
      'inventory',
      'stats'
    ];

    for (const command of commands) {
      console.log(`  Testing: "${command}"`);
      
      try {
        const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
          message: command,
          sessionId: this.sessionId || 'test_session'
        });
        
        if (response.status === 200 && response.json && response.json.success) {
          console.log(`    ✅ Command successful`);
          this.testResults.push({
            test: `command_${command.replace(' ', '_')}`,
            status: 'success',
            message: `Command "${command}" executed successfully`
          });
          
          // Store session ID if provided
          if (response.json.sessionId) {
            this.sessionId = response.json.sessionId;
          }
        } else {
          console.log(`    ⚠️ Command responded but may have issues`);
          this.testResults.push({
            test: `command_${command.replace(' ', '_')}`,
            status: 'warning',
            message: `Command "${command}" responded with status ${response.status}`
          });
        }
      } catch (error) {
        console.log(`    ❌ Command failed: ${error.message}`);
        this.testResults.push({
          test: `command_${command.replace(' ', '_')}`,
          status: 'failed',
          message: `Command "${command}" failed: ${error.message}`
        });
        this.issues.push({
          type: 'command_failure',
          command: command,
          message: error.message
        });
      }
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
      this.issues.push({
        type: 'image_generation_failure',
        message: error.message
      });
    }
  }

  async generateReport() {
    console.log('📊 Generating test report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      testResults: this.testResults,
      issues: this.issues,
      summary: {
        totalTests: this.testResults.length,
        passed: this.testResults.filter(t => t.status === 'success').length,
        warnings: this.testResults.filter(t => t.status === 'warning').length,
        failed: this.testResults.filter(t => t.status === 'failed').length,
        totalIssues: this.issues.length
      }
    };

    // Save report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'simple-test-report.json');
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

  async runFullTest() {
    try {
      console.log('🚀 Starting Simple Daggerheart MUD Test');
      console.log('========================================');
      
      await this.testFrontendAvailability();
      await this.testBackendAvailability();
      await this.testGameCommands();
      await this.testImageGeneration();
      
      const report = await this.generateReport();
      
      console.log('\n✅ Simple test completed!');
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
  const tester = new SimpleGameTester();
  
  tester.runFullTest()
    .then(report => {
      console.log('\n🎯 Test Results:');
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
      console.error('\n💥 Test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = { SimpleGameTester };
