#!/usr/bin/env node
/**
 * Test Frontend Call
 * Simulates the exact call the frontend makes to test for issues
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
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000',
        'Referer': 'http://localhost:3000'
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
        console.log('📡 Response data length:', responseData.length);
        console.log('📡 Response data preview:', responseData.substring(0, 100));
        
        try {
          const parsedData = JSON.parse(responseData);
          console.log('✅ Response is valid JSON');
          resolve({ status: res.statusCode, data: parsedData, raw: responseData });
        } catch (error) {
          console.log('❌ Response is NOT valid JSON');
          console.log('❌ JSON parse error:', error.message);
          console.log('❌ Raw response:', responseData);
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

async function testFrontendCall() {
  console.log('🧪 Testing frontend-style call to /generate-images-llm');
  console.log('====================================================');
  
  const testData = {
    triggers: [{
      type: 'LOCATION',
      description: 'A test location for image generation'
    }],
    sessionId: 'test_session_123'
  };
  
  try {
    console.log('📤 Sending request with data:', JSON.stringify(testData, null, 2));
    const response = await makeRequest('/api/test-ai-studio/generate-images-llm', 'POST', testData);
    
    console.log('\n📊 FRONTEND CALL TEST RESULTS:');
    console.log('===============================');
    console.log(`Status: ${response.status}`);
    console.log(`Is JSON: ${response.isJson !== false ? 'Yes' : 'No'}`);
    
    if (response.isJson === false) {
      console.log('\n❌ PROBLEM IDENTIFIED:');
      console.log('The endpoint is returning non-JSON data when called from frontend!');
      console.log('This explains the frontend JSON parsing error.');
      console.log('Raw response:', response.raw);
    } else {
      console.log('\n✅ Frontend call is working correctly');
      console.log('Response success:', response.data.success);
      console.log('Image count:', response.data.images ? response.data.images.length : 0);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testFrontendCall();
