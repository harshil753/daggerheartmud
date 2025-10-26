#!/usr/bin/env node
/**
 * Direct test of ImageGenerator
 */

const ImageGenerator = require('./backend/services/imageGenerator');

console.log('🧪 Testing ImageGenerator directly...');

try {
  console.log('📦 Creating ImageGenerator instance...');
  const imageGenerator = new ImageGenerator();
  
  console.log('✅ ImageGenerator created successfully');
  console.log('🔧 AI instance type:', typeof imageGenerator.ai);
  console.log('🔧 getGenerativeModel type:', typeof imageGenerator.ai.getGenerativeModel);
  
  // Test with a simple trigger
  const testTrigger = {
    type: 'LOCATION',
    description: 'A dark forest with twisted trees'
  };
  
  console.log('🎨 Testing image generation...');
  imageGenerator.generateImage(testTrigger)
    .then(result => {
      console.log('✅ Image generation result:', result);
    })
    .catch(error => {
      console.error('❌ Image generation failed:', error.message);
    });
    
} catch (error) {
  console.error('❌ Failed to create ImageGenerator:', error.message);
  console.error('Stack:', error.stack);
}
