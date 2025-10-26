#!/usr/bin/env node
/**
 * Diagnostic script to identify specific issues
 * Tests individual components and provides detailed analysis
 */

const http = require('http');
const net = require('net');

class IssueDiagnostic {
  constructor() {
    this.diagnostics = [];
  }

  async testPort(host, port) {
    return new Promise((resolve) => {
      const socket = new net.Socket();
      
      socket.setTimeout(5000);
      
      socket.on('connect', () => {
        socket.destroy();
        resolve({ available: true, message: 'Port is open and accepting connections' });
      });
      
      socket.on('timeout', () => {
        socket.destroy();
        resolve({ available: false, message: 'Connection timeout' });
      });
      
      socket.on('error', (err) => {
        resolve({ available: false, message: err.message });
      });
      
      socket.connect(port, host);
    });
  }

  async testHTTPEndpoint(url, expectedStatus = 200) {
    return new Promise((resolve) => {
      const urlObj = new URL(url);
      const options = {
        hostname: urlObj.hostname,
        port: urlObj.port,
        path: urlObj.pathname,
        method: 'GET',
        timeout: 5000
      };

      const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          resolve({
            success: true,
            status: res.statusCode,
            headers: res.headers,
            body: body.substring(0, 200) // First 200 chars
          });
        });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({ success: false, error: 'Request timeout' });
      });

      req.on('error', (err) => {
        resolve({ success: false, error: err.message });
      });

      req.end();
    });
  }

  async testBackendAPI() {
    console.log('🔧 Testing backend API endpoints...');
    
    const endpoints = [
      { url: 'http://localhost:3001/api/test-ai-studio/send-message', method: 'POST' },
      { url: 'http://localhost:3001/api/test-ai-studio/generate-images-llm', method: 'POST' }
  ];

    for (const endpoint of endpoints) {
      console.log(`  Testing: ${endpoint.url}`);
      
      try {
        const result = await this.testHTTPEndpoint(endpoint.url);
        
        if (result.success) {
          console.log(`    ✅ Status: ${result.status}`);
          this.diagnostics.push({
            component: 'backend_api',
            endpoint: endpoint.url,
            status: 'success',
            details: `HTTP ${result.status}`
          });
        } else {
          console.log(`    ❌ Error: ${result.error}`);
          this.diagnostics.push({
            component: 'backend_api',
            endpoint: endpoint.url,
            status: 'failed',
            details: result.error
          });
        }
      } catch (error) {
        console.log(`    ❌ Exception: ${error.message}`);
        this.diagnostics.push({
          component: 'backend_api',
          endpoint: endpoint.url,
          status: 'failed',
          details: error.message
        });
      }
    }
  }

  async testPortConnectivity() {
    console.log('🔌 Testing port connectivity...');
    
    const ports = [
      { name: 'Frontend (3000)', port: 3000 },
      { name: 'Backend (3001)', port: 3001 }
    ];

    for (const port of ports) {
      console.log(`  Testing ${port.name}...`);
      
      const result = await this.testPort('localhost', port.port);
      
      if (result.available) {
        console.log(`    ✅ ${result.message}`);
        this.diagnostics.push({
          component: 'port_connectivity',
          port: port.port,
          status: 'success',
          details: result.message
        });
      } else {
        console.log(`    ❌ ${result.message}`);
        this.diagnostics.push({
          component: 'port_connectivity',
          port: port.port,
          status: 'failed',
          details: result.message
        });
      }
    }
  }

  async testFrontendContent() {
    console.log('🌐 Testing frontend content...');
    
    try {
      const result = await this.testHTTPEndpoint('http://localhost:3000');
      
      if (result.success) {
        console.log(`    ✅ Frontend responding with status ${result.status}`);
        
        // Check for specific content
        if (result.body.includes('Daggerheart')) {
          console.log('    ✅ Daggerheart content found');
          this.diagnostics.push({
            component: 'frontend_content',
            status: 'success',
            details: 'Daggerheart content detected'
          });
        } else {
          console.log('    ⚠️ Daggerheart content not found');
          this.diagnostics.push({
            component: 'frontend_content',
            status: 'warning',
            details: 'Daggerheart content not detected'
          });
        }
      } else {
        console.log(`    ❌ Frontend error: ${result.error}`);
        this.diagnostics.push({
          component: 'frontend_content',
          status: 'failed',
          details: result.error
        });
      }
    } catch (error) {
      console.log(`    ❌ Frontend exception: ${error.message}`);
      this.diagnostics.push({
        component: 'frontend_content',
        status: 'failed',
        details: error.message
      });
    }
  }

  async generateDiagnosticReport() {
    console.log('📊 Generating diagnostic report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      diagnostics: this.diagnostics,
      summary: {
        total: this.diagnostics.length,
        success: this.diagnostics.filter(d => d.status === 'success').length,
        warnings: this.diagnostics.filter(d => d.status === 'warning').length,
        failed: this.diagnostics.filter(d => d.status === 'failed').length
      },
      recommendations: this.generateRecommendations()
    };

    // Save diagnostic report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, 'diagnostic-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Diagnostic report saved to:', reportPath);
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Analyze diagnostics and generate recommendations
    const portIssues = this.diagnostics.filter(d => 
      d.component === 'port_connectivity' && d.status === 'failed'
    );
    
    const backendIssues = this.diagnostics.filter(d => 
      d.component === 'backend_api' && d.status === 'failed'
    );
    
    const frontendIssues = this.diagnostics.filter(d => 
      d.component === 'frontend_content' && d.status === 'failed'
    );
    
    if (portIssues.length > 0) {
      recommendations.push('Check if servers are running on the correct ports');
      recommendations.push('Verify firewall settings are not blocking connections');
    }
    
    if (backendIssues.length > 0) {
      recommendations.push('Check backend server logs for errors');
      recommendations.push('Verify backend server is properly configured');
      recommendations.push('Check if backend server is handling requests correctly');
    }
    
    if (frontendIssues.length > 0) {
      recommendations.push('Check frontend server logs for errors');
      recommendations.push('Verify frontend server is serving the correct content');
    }
    
    // General recommendations
    recommendations.push('Check system resources (CPU, memory, disk space)');
    recommendations.push('Verify no other processes are using the same ports');
    recommendations.push('Check network connectivity between frontend and backend');
    
    return recommendations;
  }

  async printDiagnosticSummary(report) {
    console.log('\n🔍 DIAGNOSTIC SUMMARY');
    console.log('====================');
    console.log(`Total Tests: ${report.summary.total}`);
    console.log(`✅ Success: ${report.summary.success}`);
    console.log(`⚠️ Warnings: ${report.summary.warnings}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    
    if (report.recommendations.length > 0) {
      console.log('\n💡 RECOMMENDATIONS:');
      report.recommendations.forEach((rec, index) => {
        console.log(`  ${index + 1}. ${rec}`);
      });
    }
    
    console.log('\n📋 TROUBLESHOOTING STEPS:');
    console.log('  1. Check if both servers are running:');
    console.log('     - Frontend: npm run dev (port 3000)');
    console.log('     - Backend: npm start (port 3001)');
    console.log('  2. Check server logs for error messages');
    console.log('  3. Verify no port conflicts with other applications');
    console.log('  4. Test with a simple HTTP request tool like curl or Postman');
  }

  async runDiagnostics() {
    try {
      console.log('🔍 Starting Daggerheart MUD Diagnostics');
      console.log('========================================');
      
      await this.testPortConnectivity();
      await this.testFrontendContent();
      await this.testBackendAPI();
      
      const report = await this.generateDiagnosticReport();
      await this.printDiagnosticSummary(report);
      
      console.log('\n✅ Diagnostics completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Diagnostics failed:', error.message);
      throw error;
    }
  }
}

// Run diagnostics if this script is executed directly
if (require.main === module) {
  const diagnostic = new IssueDiagnostic();
  
  diagnostic.runDiagnostics()
    .then(report => {
      const hasIssues = report.summary.failed > 0;
      console.log(`\n🏁 Diagnostics completed with ${hasIssues ? 'issues found' : 'no issues'}`);
      process.exit(hasIssues ? 1 : 0);
    })
    .catch(error => {
      console.error('\n💥 Diagnostics failed:', error.message);
      process.exit(1);
    });
}

module.exports = { IssueDiagnostic };
