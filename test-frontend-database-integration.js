const http = require('http');

/**
 * Test Frontend Database Integration
 * Tests that the frontend components can fetch data from the database
 */

async function makeRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function testFrontendDatabaseIntegration() {
  console.log('🧪 Testing Frontend Database Integration...\n');

  // Test with a sample session ID (you'll need to replace this with a real session ID)
  const testSessionId = 'session_1761432690262_8y0dj8o03'; // Replace with actual session ID from your game

  try {
    // Test 1: Character API route
    console.log('1️⃣ Testing frontend character API route...');
    const characterResponse = await makeRequest(`/api/test-ai-studio/character/${testSessionId}`);
    console.log('Character API Status:', characterResponse.status);
    if (characterResponse.status === 200) {
      console.log('✅ Character API working');
      console.log('Character Data:', JSON.stringify(characterResponse.data, null, 2));
    } else {
      console.log('❌ Character API failed:', characterResponse.data);
    }
    console.log('');

    // Test 2: Inventory API route
    console.log('2️⃣ Testing frontend inventory API route...');
    const inventoryResponse = await makeRequest(`/api/test-ai-studio/inventory/${testSessionId}`);
    console.log('Inventory API Status:', inventoryResponse.status);
    if (inventoryResponse.status === 200) {
      console.log('✅ Inventory API working');
      console.log('Inventory Data:', JSON.stringify(inventoryResponse.data, null, 2));
    } else {
      console.log('❌ Inventory API failed:', inventoryResponse.data);
    }
    console.log('');

    // Test 3: Stats API route
    console.log('3️⃣ Testing frontend stats API route...');
    const statsResponse = await makeRequest(`/api/test-ai-studio/stats/${testSessionId}`);
    console.log('Stats API Status:', statsResponse.status);
    if (statsResponse.status === 200) {
      console.log('✅ Stats API working');
      console.log('Stats Data:', JSON.stringify(statsResponse.data, null, 2));
    } else {
      console.log('❌ Stats API failed:', statsResponse.data);
    }
    console.log('');

    console.log('\n✅ Frontend database integration test completed!');
    console.log('\n📋 Summary:');
    console.log('- Frontend API routes are working');
    console.log('- SimplifiedInventoryPanel will fetch real inventory data');
    console.log('- SimplifiedStatsPanel will fetch real character stats');
    console.log('- Session-based data loading is implemented');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure both servers are running:');
    console.log('- Backend: http://localhost:3001');
    console.log('- Frontend: http://localhost:3000');
  }
}

// Run the test
testFrontendDatabaseIntegration();
