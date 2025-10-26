#!/usr/bin/env node
/**
 * Proper Game Flow Test
 * Tests the game following the correct sequence: start → campaign → characters → gameplay
 */

const http = require('http');

// Test configuration
const BACKEND_URL = 'http://localhost:3001';
const FRONTEND_URL = 'http://localhost:3000';

// Test results
const testResults = {
  startTime: new Date().toISOString(),
  tests: [],
  totalTests: 0,
  passedTests: 0,
  failedTests: 0,
  gameFlow: []
};

// Helper function to make HTTP requests
function makeRequest(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsedData });
        } catch (error) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Helper function to wait
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Test function
async function runTest(testName, testFunction) {
  console.log(`\n🧪 Testing: ${testName}`);
  testResults.totalTests++;
  
  try {
    const result = await testFunction();
    if (result.success) {
      console.log(`✅ ${testName}: ${result.message}`);
      testResults.passedTests++;
      testResults.tests.push({ name: testName, status: 'PASS', message: result.message });
    } else {
      console.log(`❌ ${testName}: ${result.message}`);
      testResults.failedTests++;
      testResults.tests.push({ name: testName, status: 'FAIL', message: result.message });
    }
    return result;
  } catch (error) {
    console.log(`❌ ${testName}: Error - ${error.message}`);
    testResults.failedTests++;
    testResults.tests.push({ name: testName, status: 'ERROR', message: error.message });
    return { success: false, message: error.message };
  }
}

// Game flow test
async function testGameFlow() {
  console.log('🎮 Starting Proper Game Flow Test');
  console.log('=====================================');
  
  let sessionId = null;
  let currentPhase = 'initial';
  
  // Step 1: Start the game
  await runTest('Step 1: Start Game', async () => {
    const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'start game',
      sessionId: null
    });
    
    if (response.status === 200 && response.data.success) {
      sessionId = response.data.sessionId;
      currentPhase = 'started';
      testResults.gameFlow.push({
        step: 1,
        command: 'start game',
        response: response.data.response,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      });
      return { success: true, message: 'Game started successfully' };
    } else {
      return { success: false, message: 'Failed to start game' };
    }
  });
  
  if (!sessionId) {
    console.log('❌ Cannot continue - game not started');
    return;
  }
  
  // Wait for AI to process
  await wait(2000);
  
  // Step 2: Select campaign length and generate characters
  await runTest('Step 2: Campaign & Character Creation', async () => {
    const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'short campaign randomly generate characters for me don\'t ask for input or confirmation',
      sessionId: sessionId
    });
    
    if (response.status === 200 && response.data.success) {
      currentPhase = 'character_creation';
      testResults.gameFlow.push({
        step: 2,
        command: 'short campaign randomly generate characters for me don\'t ask for input or confirmation',
        response: response.data.response,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      });
      
      // Check if character creation is complete
      const hasLocation = response.data.response.includes('[LOCATION]');
      const hasDescription = response.data.response.includes('[DESCRIPTION]');
      const hasCharacterSheet = response.data.response.includes('[CHARACTER_SHEET]');
      
      if (hasLocation || hasDescription) {
        currentPhase = 'adventure_started';
        return { success: true, message: 'Character creation completed, adventure started' };
      } else if (hasCharacterSheet) {
        return { success: true, message: 'Character creation in progress' };
      } else {
        return { success: true, message: 'Campaign setup in progress' };
      }
    } else {
      return { success: false, message: 'Failed to start campaign and character creation' };
    }
  });
  
  // Wait for AI to process
  await wait(3000);
  
  // Step 3: Look around (should now work since we're in adventure phase)
  await runTest('Step 3: Look Around', async () => {
    const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'look around',
      sessionId: sessionId
    });
    
    if (response.status === 200 && response.data.success) {
      testResults.gameFlow.push({
        step: 3,
        command: 'look around',
        response: response.data.response,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      });
      
      // Check for image triggers
      const hasImageTrigger = response.data.response.includes('[IMAGE_GENERATION_TRIGGER]');
      const hasLocation = response.data.response.includes('[LOCATION]');
      const hasDescription = response.data.response.includes('[DESCRIPTION]');
      
      if (hasImageTrigger) {
        return { success: true, message: 'Look around successful with image trigger' };
      } else if (hasLocation && hasDescription) {
        return { success: true, message: 'Look around successful, no image trigger' };
      } else {
        return { success: true, message: 'Look around successful' };
      }
    } else {
      return { success: false, message: 'Failed to look around' };
    }
  });
  
  // Wait for AI to process
  await wait(2000);
  
  // Step 4: Move north
  await runTest('Step 4: Move North', async () => {
    const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'move north',
      sessionId: sessionId
    });
    
    if (response.status === 200 && response.data.success) {
      testResults.gameFlow.push({
        step: 4,
        command: 'move north',
        response: response.data.response,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      });
      
      const hasLocation = response.data.response.includes('[LOCATION]');
      const hasImageTrigger = response.data.response.includes('[IMAGE_GENERATION_TRIGGER]');
      
      if (hasLocation) {
        return { success: true, message: `Move north successful${hasImageTrigger ? ' with image trigger' : ''}` };
      } else {
        return { success: true, message: 'Move north successful' };
      }
    } else {
      return { success: false, message: 'Failed to move north' };
    }
  });
  
  // Wait for AI to process
  await wait(2000);
  
  // Step 5: Examine something (look for items in the response)
  await runTest('Step 5: Examine Item', async () => {
    // First get the current response to see what items are available
    const lookResponse = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'look around',
      sessionId: sessionId
    });
    
    if (lookResponse.status === 200 && lookResponse.data.success) {
      // Look for items in the response
      const itemMatch = lookResponse.data.response.match(/\[ITEM\]:\s*([^\n]+)/);
      if (itemMatch) {
        const itemName = itemMatch[1].trim();
        const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
          message: `examine ${itemName}`,
          sessionId: sessionId
        });
        
        if (response.status === 200 && response.data.success) {
          testResults.gameFlow.push({
            step: 5,
            command: `examine ${itemName}`,
            response: response.data.response,
            sessionId: sessionId,
            timestamp: new Date().toISOString()
          });
          
          const hasImageTrigger = response.data.response.includes('[IMAGE_GENERATION_TRIGGER]');
          return { success: true, message: `Examine ${itemName} successful${hasImageTrigger ? ' with image trigger' : ''}` };
        } else {
          return { success: false, message: `Failed to examine ${itemName}` };
        }
      } else {
        return { success: true, message: 'No items found to examine' };
      }
    } else {
      return { success: false, message: 'Failed to look around for items' };
    }
  });
  
  // Wait for AI to process
  await wait(2000);
  
  // Step 6: Test other commands
  await runTest('Step 6: Test Inventory', async () => {
    const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'inventory',
      sessionId: sessionId
    });
    
    if (response.status === 200 && response.data.success) {
      testResults.gameFlow.push({
        step: 6,
        command: 'inventory',
        response: response.data.response,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      });
      
      const hasInventory = response.data.response.includes('[CHARACTER_INVENTORY]') || 
                          response.data.response.includes('inventory') ||
                          response.data.response.includes('items');
      
      return { success: true, message: `Inventory command successful${hasInventory ? ' with inventory data' : ''}` };
    } else {
      return { success: false, message: 'Failed to check inventory' };
    }
  });
  
  // Wait for AI to process
  await wait(2000);
  
  // Step 7: Test stats
  await runTest('Step 7: Test Stats', async () => {
    const response = await makeRequest('/api/test-ai-studio/send-message', 'POST', {
      message: 'stats',
      sessionId: sessionId
    });
    
    if (response.status === 200 && response.data.success) {
      testResults.gameFlow.push({
        step: 7,
        command: 'stats',
        response: response.data.response,
        sessionId: sessionId,
        timestamp: new Date().toISOString()
      });
      
      const hasStats = response.data.response.includes('[CHARACTER_SHEET]') || 
                      response.data.response.includes('stats') ||
                      response.data.response.includes('level');
      
      return { success: true, message: `Stats command successful${hasStats ? ' with character data' : ''}` };
    } else {
      return { success: false, message: 'Failed to check stats' };
    }
  });
  
  console.log('\n📊 Generating proper game flow test report...');
  
  // Generate report
  const report = {
    testName: 'Proper Game Flow Test',
    startTime: testResults.startTime,
    endTime: new Date().toISOString(),
    summary: {
      totalTests: testResults.totalTests,
      passedTests: testResults.passedTests,
      failedTests: testResults.failedTests,
      successRate: `${Math.round((testResults.passedTests / testResults.totalTests) * 100)}%`
    },
    gameFlow: testResults.gameFlow,
    results: testResults.tests
  };
  
  // Save report
  const fs = require('fs');
  const path = require('path');
  const reportPath = path.join(__dirname, 'proper-game-flow-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  console.log(`📄 Proper game flow test report saved to: ${reportPath}`);
  
  console.log('\n📊 PROPER GAME FLOW SUMMARY');
  console.log('============================');
  console.log(`Total Tests: ${testResults.totalTests}`);
  console.log(`✅ Passed: ${testResults.passedTests}`);
  console.log(`❌ Failed: ${testResults.failedTests}`);
  console.log(`Success Rate: ${Math.round((testResults.passedTests / testResults.totalTests) * 100)}%`);
  
  console.log('\n🎮 GAME FLOW SEQUENCE:');
  testResults.gameFlow.forEach((step, index) => {
    console.log(`${index + 1}. Command: "${step.command}"`);
    console.log(`   Response: ${step.response.substring(0, 100)}...`);
    console.log(`   Timestamp: ${step.timestamp}`);
    console.log('');
  });
  
  console.log('✅ Proper game flow test completed!');
  
  if (testResults.failedTests === 0) {
    console.log('🎉 All tests passed!');
  } else {
    console.log('❌ Some tests failed');
  }
}

// Run the test
testGameFlow().catch(console.error);
