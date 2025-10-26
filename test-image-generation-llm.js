#!/usr/bin/env node
/**
 * Test script for LLM-based image generation
 * This script tests the new image generation functionality
 */

const fetch = require('node-fetch');

async function testImageGeneration() {
  console.log('🎨 Testing LLM-based Image Generation');
  console.log('=====================================');

  try {
    // Test data
    const testTriggers = [
      {
        type: 'CHARACTER',
        description: 'A brave warrior with a sword and shield, standing in a medieval tavern'
      },
      {
        type: 'LOCATION',
        description: 'A dark dungeon corridor with flickering torches and stone walls'
      }
    ];

    const testSessionId = 'test_session_' + Date.now();

    console.log('📨 Sending test request to LLM image generation endpoint...');
    console.log('🔧 Triggers:', JSON.stringify(testTriggers, null, 2));

    const response = await fetch('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        triggers: testTriggers,
        sessionId: testSessionId
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    console.log('✅ Response received:');
    console.log('📊 Success:', data.success);
    console.log('📊 Generated:', data.generated);
    console.log('📊 Total:', data.total);
    console.log('📊 Method:', data.method);

    if (data.images && data.images.length > 0) {
      console.log('\n🎨 Image Results:');
      data.images.forEach((image, index) => {
        console.log(`\nImage ${index + 1}:`);
        console.log(`  Success: ${image.success}`);
        console.log(`  Type: ${image.trigger?.type}`);
        console.log(`  Description: ${image.trigger?.description}`);
        console.log(`  Has Image Data: ${!!image.imageData}`);
        console.log(`  MIME Type: ${image.mimeType}`);
        if (image.error) {
          console.log(`  Error: ${image.error}`);
        }
      });
    }

    console.log('\n✅ Test completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  testImageGeneration()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Unexpected error:', error);
      process.exit(1);
    });
}

module.exports = { testImageGeneration };
