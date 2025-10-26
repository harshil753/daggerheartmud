#!/usr/bin/env node
/**
 * Direct backend test
 * Tests backend endpoints without external dependencies
 */

const http = require('http');

async function testBackend() {
  console.log('🔧 Testing backend directly...');
  
  // Test health endpoint
  console.log('Testing /health endpoint...');
  try {
    const healthResponse = await makeRequest('http://localhost:3001/health');
    console.log(`Health check: ${healthResponse.status} - ${healthResponse.body}`);
  } catch (error) {
    console.log(`Health check failed: ${error.message}`);
  }
  
  // Test API endpoint
  console.log('Testing /api/test-ai-studio/send-message endpoint...');
  try {
    const apiResponse = await makeRequest('http://localhost:3001/api/test-ai-studio/send-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'test', sessionId: 'test' })
    });
    console.log(`API test: ${apiResponse.status} - ${apiResponse.body.substring(0, 100)}...`);
  } catch (error) {
    console.log(`API test failed: ${error.message}`);
  }
}

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname,
      method: options.method || 'GET',
      headers: options.headers || {}
    };

    const req = http.request(requestOptions, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: body
        });
      });
    });

    req.on('error', reject);
    
    if (options.body) {
      req.write(options.body);
    }
    
    req.end();
  });
}

// Run the test
testBackend()
  .then(() => {
    console.log('✅ Backend test completed');
  })
  .catch(error => {
    console.error('❌ Backend test failed:', error.message);
  });
