#!/usr/bin/env node
/**
 * Test Frontend Rendering
 * Checks if React components are being rendered properly
 */

const http = require('http');

class FrontendRenderingTest {
  constructor() {
    this.results = [];
  }

  async makeRequest(url) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const options = {
        hostname: urlObj.hostname,
        port: urlObj.port,
        path: urlObj.pathname,
        method: 'GET',
        timeout: 10000
      };

      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: body
          });
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.on('error', (err) => {
        reject(err);
      });
      
      req.end();
    });
  }

  async testFrontendRendering() {
    console.log('🌐 Testing frontend rendering...');
    
    try {
      const response = await this.makeRequest('http://localhost:3000');
      
      if (response.status === 200) {
        console.log('✅ Frontend accessible');
        
        // Check for key components and classes
        const checks = [
          { name: 'Game Session', pattern: 'game-session', found: response.body.includes('game-session') },
          { name: 'Game Controls', pattern: 'game-controls', found: response.body.includes('game-controls') },
          { name: 'Image Display Area', pattern: 'image-display-area', found: response.body.includes('image-display-area') },
          { name: 'Terminal Panel', pattern: 'terminal-panel', found: response.body.includes('terminal-panel') },
          { name: 'Game Sidebar', pattern: 'game-sidebar', found: response.body.includes('game-sidebar') },
          { name: 'React Root', pattern: '__next', found: response.body.includes('__next') },
          { name: 'Next.js Script', pattern: '_next/static', found: response.body.includes('_next/static') }
        ];
        
        console.log('\n📊 Component Rendering Check:');
        checks.forEach(check => {
          console.log(`${check.found ? '✅' : '❌'} ${check.name}: ${check.found ? 'Found' : 'Not Found'}`);
        });
        
        // Check if it's a Next.js app
        const isNextJS = response.body.includes('__next') || response.body.includes('_next/static');
        console.log(`\n📊 Next.js App: ${isNextJS ? '✅ Yes' : '❌ No'}`);
        
        // Check if it's server-side rendered
        const isSSR = response.body.includes('game-session') && response.body.includes('game-controls');
        console.log(`📊 Server-Side Rendered: ${isSSR ? '✅ Yes' : '❌ No'}`);
        
        // Check if it's client-side only
        const isClientOnly = response.body.includes('__NEXT_DATA__') && !response.body.includes('game-session');
        console.log(`📊 Client-Side Only: ${isClientOnly ? '✅ Yes' : '❌ No'}`);
        
        this.results.push({
          test: 'frontend_rendering',
          status: 'success',
          message: 'Frontend rendering analysis completed',
          checks: checks,
          isNextJS,
          isSSR,
          isClientOnly
        });
        
        // Show a snippet of the HTML
        console.log('\n📝 HTML Snippet (first 500 chars):');
        console.log(response.body.substring(0, 500) + '...');
        
      } else {
        console.log(`❌ Frontend not accessible: ${response.status}`);
        this.results.push({
          test: 'frontend_rendering',
          status: 'failed',
          message: `Frontend not accessible: ${response.status}`
        });
      }
    } catch (error) {
      console.log('❌ Frontend rendering test failed:', error.message);
      this.results.push({
        test: 'frontend_rendering',
        status: 'failed',
        message: error.message
      });
    }
  }

  async generateReport() {
    console.log('📊 Generating frontend rendering report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      results: this.results
    };

    // Save report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'frontend-rendering-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Frontend rendering report saved to:', reportPath);
    
    return report;
  }

  async runTest() {
    try {
      console.log('🔍 Starting Frontend Rendering Test');
      console.log('====================================');
      
      await this.testFrontendRendering();
      
      const report = await this.generateReport();
      
      console.log('\n✅ Frontend rendering test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Frontend rendering test failed:', error.message);
      await this.generateReport();
      throw error;
    }
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const tester = new FrontendRenderingTest();
  
  tester.runTest()
    .then(report => {
      console.log('\n🎯 Frontend Rendering Results:');
      const result = report.results[0];
      if (result && result.status === 'success') {
        console.log(`Next.js App: ${result.isNextJS ? 'Yes' : 'No'}`);
        console.log(`Server-Side Rendered: ${result.isSSR ? 'Yes' : 'No'}`);
        console.log(`Client-Side Only: ${result.isClientOnly ? 'Yes' : 'No'}`);
      }
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Frontend rendering test failed:', error.message);
      process.exit(1);
    });
}

module.exports = { FrontendRenderingTest };
