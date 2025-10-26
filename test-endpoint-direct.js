#!/usr/bin/env node
/**
 * Direct Endpoint Test
 * Tests the /generate-images-llm endpoint directly to see what it returns
 */

const http = require('http');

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
        console.log('📡 Response status:', res.statusCode);
        console.log('📡 Response headers:', res.headers);
        console.log('📡 Response data type:', typeof responseData);
        console.log('📡 Response data length:', responseData.length);
        console.log('📡 Response data preview:', responseData.substring(0, 200));
        
        try {
          const parsedData = JSON.parse(responseData);
          console.log('✅ Response is valid JSON');
          resolve({ status: res.statusCode, data: parsedData, raw: responseData });
        } catch (error) {
          console.log('❌ Response is NOT valid JSON');
          console.log('❌ JSON parse error:', error.message);
          resolve({ status: res.statusCode, data: responseData, raw: responseData, isJson: false });
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request error:', error);
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testEndpoint() {
  console.log('🧪 Testing /generate-images-llm endpoint directly');
  console.log('================================================');
  
  const testData = {
    triggers: [{
      type: 'LOCATION',
      description: 'A test location for image generation'
    }],
    sessionId: 'test_session_123'
  };
  
  try {
    const response = await makeRequest('/api/test-ai-studio/generate-images-llm', 'POST', testData);
    
    console.log('\n📊 ENDPOINT TEST RESULTS:');
    console.log('==========================');
    console.log(`Status: ${response.status}`);
    console.log(`Is JSON: ${response.isJson !== false ? 'Yes' : 'No'}`);
    console.log(`Data type: ${typeof response.data}`);
    
    if (response.isJson === false) {
      console.log('\n❌ PROBLEM IDENTIFIED:');
      console.log('The endpoint is returning non-JSON data!');
      console.log('Raw response:', response.raw);
    } else {
      console.log('\n✅ Endpoint is working correctly');
      console.log('Response data:', response.data);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testEndpoint();
