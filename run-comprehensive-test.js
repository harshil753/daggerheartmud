#!/usr/bin/env node
/**
 * Comprehensive Test Runner
 * Coordinates Selenium tests and backend monitoring
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class ComprehensiveTestRunner {
  constructor() {
    this.seleniumProcess = null;
    this.backendMonitor = null;
    this.testResults = {
      selenium: null,
      backend: null,
      combined: null
    };
  }

  async checkPrerequisites() {
    console.log('🔍 Checking prerequisites...');
    
    const checks = [
      { name: 'Frontend Server (3000)', url: 'http://localhost:3000' },
      { name: 'Backend Server (3001)', url: 'http://localhost:3001' }
    ];

    for (const check of checks) {
      try {
        const response = await fetch(check.url);
        if (response.ok) {
          console.log(`✅ ${check.name}: Running`);
        } else {
          console.log(`⚠️ ${check.name}: Responding but with issues (${response.status})`);
        }
      } catch (error) {
        console.log(`❌ ${check.name}: Not running - ${error.message}`);
        throw new Error(`${check.name} is not available`);
      }
    }
    
    console.log('✅ All prerequisites met');
  }

  async installDependencies() {
    console.log('📦 Installing test dependencies...');
    
    return new Promise((resolve, reject) => {
      const install = spawn('npm', ['install', '--prefix', __dirname, 'selenium-webdriver', 'chromedriver'], {
        stdio: 'inherit'
      });
      
      install.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Dependencies installed');
          resolve();
        } else {
          reject(new Error('Failed to install dependencies'));
        }
      });
    });
  }

  async runSeleniumTests() {
    console.log('🤖 Starting Selenium tests...');
    
    return new Promise((resolve, reject) => {
      this.seleniumProcess = spawn('node', ['selenium-game-test.js'], {
        stdio: 'pipe',
        cwd: __dirname
      });
      
      let output = '';
      let errorOutput = '';
      
      this.seleniumProcess.stdout.on('data', (data) => {
        output += data.toString();
        console.log(data.toString().trim());
      });
      
      this.seleniumProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
        console.error(data.toString().trim());
      });
      
      this.seleniumProcess.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Selenium tests completed');
          this.testResults.selenium = {
            status: 'success',
            output,
            errorOutput
          };
          resolve();
        } else {
          console.log('❌ Selenium tests failed');
          this.testResults.selenium = {
            status: 'failed',
            output,
            errorOutput,
            exitCode: code
          };
          reject(new Error('Selenium tests failed'));
        }
      });
    });
  }

  async runBackendMonitoring() {
    console.log('📡 Starting backend monitoring...');
    
    return new Promise((resolve, reject) => {
      this.backendMonitor = spawn('node', ['backend-log-monitor.js'], {
        stdio: 'pipe',
        cwd: __dirname
      });
      
      let output = '';
      let errorOutput = '';
      
      this.backendMonitor.stdout.on('data', (data) => {
        output += data.toString();
        console.log(data.toString().trim());
      });
      
      this.backendMonitor.stderr.on('data', (data) => {
        errorOutput += data.toString();
        console.error(data.toString().trim());
      });
      
      this.backendMonitor.on('close', (code) => {
        console.log('✅ Backend monitoring completed');
        this.testResults.backend = {
          status: code === 0 ? 'success' : 'failed',
          output,
          errorOutput,
          exitCode: code
        };
        resolve();
      });
    });
  }

  async generateCombinedReport() {
    console.log('📊 Generating combined test report...');
    
    const report = {
      timestamp: new Date().toISOString(),
      testResults: this.testResults,
      summary: {
        seleniumStatus: this.testResults.selenium?.status || 'not_run',
        backendStatus: this.testResults.backend?.status || 'not_run',
        overallStatus: this.getOverallStatus()
      },
      recommendations: this.generateRecommendations()
    };

    // Save combined report
    const reportPath = path.join(__dirname, 'comprehensive-test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Combined test report saved to:', reportPath);
    
    // Print final summary
    console.log('\n🎯 COMPREHENSIVE TEST SUMMARY');
    console.log('============================');
    console.log(`Selenium Tests: ${report.summary.seleniumStatus}`);
    console.log(`Backend Monitoring: ${report.summary.backendStatus}`);
    console.log(`Overall Status: ${report.summary.overallStatus}`);
    
    if (report.recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      report.recommendations.forEach((rec, index) => {
        console.log(`  ${index + 1}. ${rec}`);
      });
    }
    
    return report;
  }

  getOverallStatus() {
    const seleniumOk = this.testResults.selenium?.status === 'success';
    const backendOk = this.testResults.backend?.status === 'success';
    
    if (seleniumOk && backendOk) return 'success';
    if (seleniumOk || backendOk) return 'partial';
    return 'failed';
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (this.testResults.selenium?.status === 'failed') {
      recommendations.push('Fix Selenium test failures - check browser automation');
    }
    
    if (this.testResults.backend?.status === 'failed') {
      recommendations.push('Fix backend monitoring issues - check server logs');
    }
    
    if (this.testResults.selenium?.errorOutput?.includes('JSON.parse')) {
      recommendations.push('Fix JSON parsing errors in image generation');
    }
    
    if (this.testResults.selenium?.errorOutput?.includes('PGRST116')) {
      recommendations.push('Fix database save point creation errors');
    }
    
    return recommendations;
  }

  async cleanup() {
    console.log('🧹 Cleaning up processes...');
    
    if (this.seleniumProcess) {
      this.seleniumProcess.kill();
    }
    
    if (this.backendMonitor) {
      this.backendMonitor.kill();
    }
    
    console.log('✅ Cleanup complete');
  }

  async runFullTest() {
    try {
      console.log('🚀 Starting Comprehensive Daggerheart MUD Test');
      console.log('===============================================');
      
      // Check prerequisites
      await this.checkPrerequisites();
      
      // Install dependencies if needed
      try {
        await this.installDependencies();
      } catch (error) {
        console.log('⚠️ Dependency installation failed, continuing with existing setup');
      }
      
      // Start backend monitoring in background
      const backendPromise = this.runBackendMonitoring();
      
      // Run Selenium tests
      await this.runSeleniumTests();
      
      // Wait for backend monitoring to complete
      await backendPromise;
      
      // Generate combined report
      const report = await this.generateCombinedReport();
      
      console.log('\n🎉 Comprehensive test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Comprehensive test failed:', error.message);
      
      // Generate partial report
      await this.generateCombinedReport();
      throw error;
    } finally {
      await this.cleanup();
    }
  }
}

// Run the comprehensive test if this script is executed directly
if (require.main === module) {
  const runner = new ComprehensiveTestRunner();
  
  runner.runFullTest()
    .then(report => {
      console.log('\n🎯 Test Results Summary:');
      console.log(`Overall Status: ${report.summary.overallStatus}`);
      console.log(`Selenium: ${report.summary.seleniumStatus}`);
      console.log(`Backend: ${report.summary.backendStatus}`);
      
      if (report.recommendations.length > 0) {
        console.log('\n💡 Next Steps:');
        report.recommendations.forEach((rec, index) => {
          console.log(`  ${index + 1}. ${rec}`);
        });
      }
      
      process.exit(report.summary.overallStatus === 'success' ? 0 : 1);
    })
    .catch(error => {
      console.error('\n💥 Test suite failed:', error.message);
      process.exit(1);
    });
}

module.exports = { ComprehensiveTestRunner };
