#!/usr/bin/env node
/**
 * Comprehensive Debug Test
 * Tests all identified issues: database errors, image generation, image display
 */

const http = require('http');

class ComprehensiveDebugTest {
  constructor() {
    this.results = [];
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

  async testDatabaseErrors() {
    console.log('🗄️ Testing database errors...');
    
    try {
      // Test a command that should trigger database operations
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
        message: 'look around',
        sessionId: this.sessionId || 'debug_test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        console.log('✅ Database operations working - no PGRST116 errors');
        this.results.push({
          test: 'database_errors',
          status: 'success',
          message: 'No PGRST116 database errors detected'
        });
      } else {
        console.log('❌ Database operations failed');
        this.results.push({
          test: 'database_errors',
          status: 'failed',
          message: 'Database operations failed'
        });
      }
      
      // Store session ID
      if (response.json && response.json.sessionId) {
        this.sessionId = response.json.sessionId;
      }
      
    } catch (error) {
      console.log('❌ Database test failed:', error.message);
      this.results.push({
        test: 'database_errors',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testImageGeneration() {
    console.log('🎨 Testing image generation...');
    
    try {
      // Test image generation endpoint directly
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
        triggers: [{
          type: 'CHARACTER',
          description: 'A weary-looking goliath deputy with a kind but firm face, sitting behind a dusty wooden desk'
        }],
        sessionId: this.sessionId || 'debug_test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        console.log('✅ Image generation API working');
        console.log(`📊 Generated: ${response.json.generated}/${response.json.total}`);
        
        if (response.json.images && response.json.images.length > 0) {
          console.log('✅ Images generated successfully');
          this.results.push({
            test: 'image_generation',
            status: 'success',
            message: 'Images generated successfully',
            imageCount: response.json.images.length
          });
        } else {
          console.log('⚠️ No images generated');
          this.results.push({
            test: 'image_generation',
            status: 'warning',
            message: 'API working but no images generated'
          });
        }
      } else {
        console.log('❌ Image generation API failed');
        this.results.push({
          test: 'image_generation',
          status: 'failed',
          message: 'Image generation API failed'
        });
      }
    } catch (error) {
      console.log('❌ Image generation test failed:', error.message);
      this.results.push({
        test: 'image_generation',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testImageTriggers() {
    console.log('🔍 Testing image trigger detection...');
    
    try {
      // Send a command that should generate image triggers
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
        message: 'look at the deputy',
        sessionId: this.sessionId || 'debug_test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        const content = response.json.response;
        
        // Check for image triggers
        const hasImageTriggers = content.includes('[IMAGE_GENERATION_TRIGGER');
        
        if (hasImageTriggers) {
          console.log('✅ Image triggers detected in AI response');
          this.results.push({
            test: 'image_triggers',
            status: 'success',
            message: 'Image triggers detected in AI response'
          });
        } else {
          console.log('⚠️ No image triggers in AI response');
          this.results.push({
            test: 'image_triggers',
            status: 'warning',
            message: 'No image triggers detected in AI response'
          });
        }
        
        // Show a snippet of the response
        console.log(`📝 Response snippet: ${content.substring(0, 200)}...`);
      }
    } catch (error) {
      console.log('❌ Image trigger test failed:', error.message);
      this.results.push({
        test: 'image_triggers',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testFrontendImageDisplay() {
    console.log('🖼️ Testing frontend image display...');
    
    try {
      // Test if frontend is accessible
      const response = await this.makeRequest('http://localhost:3000');
      
      if (response.status === 200) {
        console.log('✅ Frontend accessible');
        
        // Check if the response contains image display area
        if (response.body.includes('image-display-area')) {
          console.log('✅ Image display area found in HTML');
          this.results.push({
            test: 'frontend_image_display',
            status: 'success',
            message: 'Image display area found in frontend'
          });
        } else {
          console.log('❌ Image display area not found in HTML');
          this.results.push({
            test: 'frontend_image_display',
            status: 'failed',
            message: 'Image display area not found in frontend HTML'
          });
        }
      } else {
        console.log('❌ Frontend not accessible');
        this.results.push({
          test: 'frontend_image_display',
          status: 'failed',
          message: 'Frontend not accessible'
        });
      }
    } catch (error) {
      console.log('❌ Frontend test failed:', error.message);
      this.results.push({
        test: 'frontend_image_display',
        status: 'failed',
        message: error.message
      });
    }
  }

  async generateReport() {
    console.log('📊 Generating debug report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      results: this.results,
      summary: {
        totalTests: this.results.length,
        passed: this.results.filter(r => r.status === 'success').length,
        warnings: this.results.filter(r => r.status === 'warning').length,
        failed: this.results.filter(r => r.status === 'failed').length
      }
    };

    // Save report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'debug-comprehensive-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Debug report saved to:', reportPath);
    
    // Print summary
    console.log('\n📊 DEBUG SUMMARY');
    console.log('=================');
    console.log(`Total Tests: ${report.summary.totalTests}`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`⚠️ Warnings: ${report.summary.warnings}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    
    if (this.results.length > 0) {
      console.log('\n🔍 DETAILED RESULTS:');
      this.results.forEach((result, index) => {
        console.log(`${index + 1}. [${result.status.toUpperCase()}] ${result.test}: ${result.message}`);
      });
    }
    
    return report;
  }

  async runFullTest() {
    try {
      console.log('🔍 Starting Comprehensive Debug Test');
      console.log('====================================');
      
      await this.testDatabaseErrors();
      await this.testImageGeneration();
      await this.testImageTriggers();
      await this.testFrontendImageDisplay();
      
      const report = await this.generateReport();
      
      console.log('\n✅ Debug test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Debug test failed:', error.message);
      await this.generateReport();
      throw error;
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const tester = new ComprehensiveDebugTest();
  
  tester.runFullTest()
    .then(report => {
      console.log('\n🎯 Debug Results:');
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
      console.error('\n💥 Debug test failed:', error.message);
      process.exit(1);
    });
}

module.exports = { ComprehensiveDebugTest };
