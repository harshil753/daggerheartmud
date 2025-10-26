/**
 * Test script for automatic seeding functionality
 */

const AutoSeeder = require('./backend/services/autoSeeder');

async function testAutoSeeding() {
  console.log('🧪 Testing automatic seeding functionality...');
  
  const autoSeeder = new AutoSeeder();
  
  try {
    // Test loading rulebook
    console.log('📚 Testing rulebook loading...');
    const rulebookContent = await autoSeeder.loadRulebook();
    console.log('✅ Rulebook loaded successfully');
    console.log(`📊 Content length: ${rulebookContent.length} characters`);
    
    // Test creating seeding prompt
    console.log('🌱 Testing seeding prompt creation...');
    const testSessionId = `test_session_${Date.now()}`;
    const seedingResult = await autoSeeder.createSeedingPrompt(testSessionId);
    
    if (seedingResult.success) {
      console.log('✅ Seeding prompt created successfully');
      console.log(`📊 Prompt length: ${seedingResult.prompt.length} characters`);
      console.log(`📊 Rulebook length: ${seedingResult.rulebookLength} characters`);
      
      // Show first 200 characters of the prompt
      console.log('📝 Prompt preview:');
      console.log(seedingResult.prompt.substring(0, 200) + '...');
    } else {
      console.error('❌ Failed to create seeding prompt:', seedingResult.error);
    }
    
    // Test rulebook statistics
    console.log('📊 Testing rulebook statistics...');
    const stats = autoSeeder.getRulebookStats();
    console.log('📊 Rulebook stats:', stats);
    
    // Test key sections extraction
    console.log('🔍 Testing key sections extraction...');
    const sections = autoSeeder.extractKeySections();
    if (sections) {
      console.log('✅ Key sections extracted');
      Object.keys(sections).forEach(section => {
        const length = sections[section].length;
        console.log(`📋 ${section}: ${length} characters`);
      });
    } else {
      console.log('⚠️ No sections extracted (rulebook not loaded)');
    }
    
    console.log('✅ Auto-seeding test completed successfully');
    
  } catch (error) {
    console.error('❌ Auto-seeding test failed:', error);
    console.error('❌ Error stack:', error.stack);
  }
}

// Run the test
testAutoSeeding().catch(console.error);
