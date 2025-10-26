#!/usr/bin/env node
/**
 * Test Image Display Functionality
 * Tests if the image display area works in the actual game flow
 */

const http = require('http');

class ImageDisplayFunctionalityTest {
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

  async testImageTriggerGeneration() {
    console.log('🎨 Testing image trigger generation...');
    
    try {
      // Send a command that should trigger image generation
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
        message: 'examine the deputy carefully',
        sessionId: this.sessionId || 'image_test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        const content = response.json.response;
        
        // Check for image triggers
        const hasImageTriggers = content.includes('[IMAGE_GENERATION_TRIGGER');
        
        if (hasImageTriggers) {
          console.log('✅ Image triggers detected in AI response');
          
          // Extract the image trigger
          const imageTriggerMatch = content.match(/\[IMAGE_GENERATION_TRIGGER[^\]]+\]/);
          if (imageTriggerMatch) {
            console.log('📝 Image trigger found:', imageTriggerMatch[0]);
          }
          
          this.results.push({
            test: 'image_trigger_generation',
            status: 'success',
            message: 'Image triggers generated successfully',
            hasImageTriggers: true
          });
        } else {
          console.log('⚠️ No image triggers in response');
          this.results.push({
            test: 'image_trigger_generation',
            status: 'warning',
            message: 'No image triggers detected'
          });
        }
        
        // Store session ID
        if (response.json.sessionId) {
          this.sessionId = response.json.sessionId;
        }
        
        // Show response snippet
        console.log(`📝 Response snippet: ${content.substring(0, 300)}...`);
        
      } else {
        console.log('❌ Failed to get AI response');
        this.results.push({
          test: 'image_trigger_generation',
          status: 'failed',
          message: 'Failed to get AI response'
        });
      }
    } catch (error) {
      console.log('❌ Image trigger test failed:', error.message);
      this.results.push({
        test: 'image_trigger_generation',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testImageGenerationAPI() {
    console.log('🖼️ Testing image generation API...');
    
    try {
      const response = await this.makeRequest('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
        triggers: [{
          type: 'CHARACTER',
          description: 'A weary-looking goliath deputy with a kind but firm face, sitting behind a dusty wooden desk'
        }],
        sessionId: this.sessionId || 'image_test_session'
      });
      
      if (response.status === 200 && response.json && response.json.success) {
        console.log('✅ Image generation API working');
        console.log(`📊 Generated: ${response.json.generated}/${response.json.total}`);
        
        if (response.json.images && response.json.images.length > 0) {
          console.log('✅ Images generated successfully');
          console.log(`📊 Image count: ${response.json.images.length}`);
          
          // Check image data
          response.json.images.forEach((image, index) => {
            console.log(`📷 Image ${index + 1}: ${image.success ? 'Success' : 'Failed'}`);
            if (image.success && image.imageData) {
              console.log(`   Data length: ${image.imageData.length} characters`);
              console.log(`   MIME type: ${image.mimeType}`);
            } else if (image.error) {
              console.log(`   Error: ${image.error}`);
            }
          });
          
          this.results.push({
            test: 'image_generation_api',
            status: 'success',
            message: 'Image generation API working correctly',
            imageCount: response.json.images.length
          });
        } else {
          console.log('⚠️ No images generated');
          this.results.push({
            test: 'image_generation_api',
            status: 'warning',
            message: 'API working but no images generated'
          });
        }
      } else {
        console.log('❌ Image generation API failed');
        this.results.push({
          test: 'image_generation_api',
          status: 'failed',
          message: 'Image generation API failed'
        });
      }
    } catch (error) {
      console.log('❌ Image generation test failed:', error.message);
      this.results.push({
        test: 'image_generation_api',
        status: 'failed',
        message: error.message
      });
    }
  }

  async testCompleteImageFlow() {
    console.log('🔄 Testing complete image flow...');
    
    try {
      // Step 1: Get AI response with image trigger
      console.log('Step 1: Getting AI response with image trigger...');
      const aiResponse = await this.makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
        message: 'look at the deputy and describe him in detail',
        sessionId: this.sessionId || 'image_test_session'
      });
      
      if (aiResponse.status === 200 && aiResponse.json && aiResponse.json.success) {
        const content = aiResponse.json.response;
        console.log('✅ AI response received');
        
        // Step 2: Check for image triggers
        const hasImageTriggers = content.includes('[IMAGE_GENERATION_TRIGGER');
        console.log(`📊 Image triggers: ${hasImageTriggers ? 'Found' : 'Not found'}`);
        
        if (hasImageTriggers) {
          // Step 3: Test image generation
          console.log('Step 2: Testing image generation...');
          const imageResponse = await this.makeRequest('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
            triggers: [{
              type: 'CHARACTER',
              description: 'A weary-looking goliath deputy with a kind but firm face, sitting behind a dusty wooden desk'
            }],
            sessionId: this.sessionId || 'image_test_session'
          });
          
          if (imageResponse.status === 200 && imageResponse.json && imageResponse.json.success) {
            console.log('✅ Complete image flow working');
            this.results.push({
              test: 'complete_image_flow',
              status: 'success',
              message: 'Complete image flow working correctly'
            });
          } else {
            console.log('❌ Image generation failed in flow');
            this.results.push({
              test: 'complete_image_flow',
              status: 'failed',
              message: 'Image generation failed in flow'
            });
          }
        } else {
          console.log('⚠️ No image triggers in AI response');
          this.results.push({
            test: 'complete_image_flow',
            status: 'warning',
            message: 'No image triggers in AI response'
          });
        }
      } else {
        console.log('❌ AI response failed');
        this.results.push({
          test: 'complete_image_flow',
          status: 'failed',
          message: 'AI response failed'
        });
      }
    } catch (error) {
      console.log('❌ Complete image flow test failed:', error.message);
      this.results.push({
        test: 'complete_image_flow',
        status: 'failed',
        message: error.message
      });
    }
  }

  async generateReport() {
    console.log('📊 Generating image display functionality report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      results: this.results
    };

    // Save report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'image-display-functionality-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Image display functionality report saved to:', reportPath);
    
    // Print summary
    console.log('\n📊 IMAGE DISPLAY FUNCTIONALITY SUMMARY');
    console.log('========================================');
    this.results.forEach((result, index) => {
      console.log(`${index + 1}. [${result.status.toUpperCase()}] ${result.test}: ${result.message}`);
    });
    
    return report;
  }

  async runTest() {
    try {
      console.log('🖼️ Starting Image Display Functionality Test');
      console.log('=============================================');
      
      await this.testImageTriggerGeneration();
      await this.testImageGenerationAPI();
      await this.testCompleteImageFlow();
      
      const report = await this.generateReport();
      
      console.log('\n✅ Image display functionality test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Image display functionality test failed:', error.message);
      await this.generateReport();
      throw error;
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const tester = new ImageDisplayFunctionalityTest();
  
  tester.runTest()
    .then(report => {
      console.log('\n🎯 Image Display Functionality Results:');
      const passed = report.results.filter(r => r.status === 'success').length;
      const total = report.results.length;
      console.log(`Overall: ${passed}/${total} tests passed`);
      
      if (passed === total) {
        console.log('🎉 All image display functionality tests passed!');
        process.exit(0);
      } else {
        console.log('❌ Some image display functionality tests failed');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('\n💥 Image display functionality test failed:', error.message);
      process.exit(1);
    });
}

module.exports = { ImageDisplayFunctionalityTest };
