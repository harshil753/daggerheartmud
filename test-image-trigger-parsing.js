#!/usr/bin/env node
/**
 * Test Image Trigger Parsing
 * Tests if the image trigger parsing is working correctly
 */

// Simulate the image processor
function parseImageTriggers(content) {
  const imageTriggerRegex = /\[IMAGE_GENERATION_TRIGGER\s*\|\s*Type:\s*([^|]+)\s*\|\s*Description:\s*([^\]]+)\]/g;
  const triggers = [];
  let match;

  while ((match = imageTriggerRegex.exec(content)) !== null) {
    triggers.push({
      type: match[1].trim(),
      description: match[2].trim(),
      fullMatch: match[0]
    });
  }

  return triggers;
}

function processResponseContent(content) {
  const triggers = parseImageTriggers(content);
  const displayContent = content.replace(/\[IMAGE_GENERATION_TRIGGER[^\]]+\]/g, '').trim();
  
  return {
    displayContent,
    triggers
  };
}

// Test with the actual content from the logs
const testContent = `**[LOCATION]**: Edge of Oakhaven - Near the Whispering Woods
**[DESCRIPTION]**: You stand on the outskirts of Oakhaven, a small village struggling against the encroaching darkness. To your back, the village huddles together, buildings made of dark wood and thatched roofs, showing signs of wear and neglect. The villagers move with a weary resignation, their faces etched with worry. Before you lies the Whispering Woods, now a blighted landscape of twisted trees and thorny vines. The air is heavy with a strange, cloying sweetness mixed with the earthy scent of decay. The path into the woods is barely discernible, swallowed by the encroaching corruption.

**[ASCII_MAP]**
\`\`\`
        12345678901234567890
    0 ######################
    1 #.......T..........W#
    2 #.......|..........|#
    3 #.......|.@.........|#
    4 #.......|..........|#
    5 ######################
\`\`\`
**[LEGEND]**: \`#=Wall\`, \`.=Floor\`, \`T=Town\`, \`W=Woods\`, \`@=Player\`, \`|=Path\`

**[IMAGE_GENERATION_TRIGGER | Type: LOCATION | Description: A dark and blighted forest with twisted trees and thorny vines. A small path leads into the darkness, barely visible. The village of Oakhaven is in the background, showing signs of wear and neglect.]**

**[DATA_TAGS]**: None
**[PROMPT]**: What do you do?`;

console.log('🧪 Testing image trigger parsing...');
console.log('====================================');

const result = processResponseContent(testContent);

console.log('📊 Results:');
console.log(`Triggers found: ${result.triggers.length}`);
console.log(`Display content length: ${result.displayContent.length}`);

if (result.triggers.length > 0) {
  console.log('\n✅ Image triggers detected:');
  result.triggers.forEach((trigger, index) => {
    console.log(`${index + 1}. Type: ${trigger.type}`);
    console.log(`   Description: ${trigger.description}`);
    console.log(`   Full match: ${trigger.fullMatch}`);
  });
} else {
  console.log('\n❌ No image triggers detected');
}

console.log('\n📝 Display content (first 200 chars):');
console.log(result.displayContent.substring(0, 200) + '...');
