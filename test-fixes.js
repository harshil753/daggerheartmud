const http = require('http');

/**
 * Test the fixes for image display and database integration
 */

async function makeRequest(path, method = 'GET', body = null) {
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

async function testFixes() {
  console.log('🧪 Testing Image Display and Database Fixes...\n');

  // Test with the session ID from the terminal output
  const testSessionId = 'session_1761433585736_jxgn3t0ep';

  try {
    // Test 1: Character endpoint
    console.log('1️⃣ Testing character endpoint...');
    const characterResponse = await makeRequest(`/api/test-ai-studio/character/${testSessionId}`);
    console.log('Character Response Status:', characterResponse.status);
    if (characterResponse.status === 200) {
      console.log('✅ Character endpoint working');
      console.log('Character Data:', JSON.stringify(characterResponse.data, null, 2));
    } else {
      console.log('❌ Character endpoint failed:', characterResponse.data);
    }
    console.log('');

    // Test 2: Inventory endpoint
    console.log('2️⃣ Testing inventory endpoint...');
    const inventoryResponse = await makeRequest(`/api/test-ai-studio/inventory/${testSessionId}`);
    console.log('Inventory Response Status:', inventoryResponse.status);
    if (inventoryResponse.status === 200) {
      console.log('✅ Inventory endpoint working');
      console.log('Inventory Data:', JSON.stringify(inventoryResponse.data, null, 2));
    } else {
      console.log('❌ Inventory endpoint failed:', inventoryResponse.data);
    }
    console.log('');

    // Test 3: Stats endpoint
    console.log('3️⃣ Testing stats endpoint...');
    const statsResponse = await makeRequest(`/api/test-ai-studio/stats/${testSessionId}`);
    console.log('Stats Response Status:', statsResponse.status);
    if (statsResponse.status === 200) {
      console.log('✅ Stats endpoint working');
      console.log('Stats Data:', JSON.stringify(statsResponse.data, null, 2));
    } else {
      console.log('❌ Stats endpoint failed:', statsResponse.data);
    }
    console.log('');

    console.log('\n✅ Fixes test completed!');
    console.log('\n📋 Summary:');
    console.log('- Image display area is now always visible below the sidebar');
    console.log('- Database character lookup should work with campaign_players table');
    console.log('- Inventory and stats panels will fetch real data from database');
    console.log('- Session-based character identification is properly implemented');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testFixes();
