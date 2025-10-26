#!/usr/bin/env node
/**
 * Final Comprehensive Test Runner
 * Combines all testing approaches for maximum coverage
 */

const { SimpleGameTester } = require('./run-simple-test.js');
const fs = require('fs');
const path = require('path');

class FinalTestRunner {
  constructor() {
    this.results = {
      simple: null,
      recommendations: []
    };
  }

  async runSimpleTests() {
    console.log('🧪 Running simple HTTP tests...');
    const tester = new SimpleGameTester();
    this.results.simple = await tester.runFullTest();
    return this.results.simple;
  }

  async analyzeResults() {
    console.log('🔍 Analyzing test results...');
    
    const analysis = {
      overallStatus: 'success',
      criticalIssues: [],
      recommendations: [],
      nextSteps: []
    };

    // Analyze simple test results
    if (this.results.simple) {
      const simpleResults = this.results.simple;
      
      if (simpleResults.summary.failed > 0) {
        analysis.overallStatus = 'failed';
        analysis.criticalIssues.push('Some basic functionality tests failed');
      }
      
      if (simpleResults.summary.warnings > 0) {
        analysis.overallStatus = 'partial';
        analysis.recommendations.push('Some tests passed with warnings - investigate');
      }
    }

    // Generate specific recommendations based on test results
    if (this.results.simple && this.results.simple.issues) {
      this.results.simple.issues.forEach(issue => {
        switch (issue.type) {
          case 'frontend_unavailable':
            analysis.recommendations.push('Start the frontend server on port 3000');
            break;
          case 'backend_unavailable':
            analysis.recommendations.push('Start the backend server on port 3001');
            break;
          case 'image_generation_failure':
            analysis.recommendations.push('Check Gemini API configuration and image generation settings');
            break;
          case 'command_failure':
            analysis.recommendations.push(`Fix command processing for: ${issue.command}`);
            break;
        }
      });
    }

    // General recommendations
    analysis.recommendations.push('Monitor backend terminal output for detailed error information');
    analysis.recommendations.push('Check browser console for frontend JavaScript errors');
    analysis.recommendations.push('Verify database connection and schema');
    analysis.recommendations.push('Test image generation with actual game interactions');

    return analysis;
  }

  async generateFinalReport() {
    console.log('📊 Generating final comprehensive report...');
    
    const analysis = await this.analyzeResults();
    
    const report = {
      timestamp: new Date().toISOString(),
      testResults: this.results,
      analysis,
      summary: {
        overallStatus: analysis.overallStatus,
        totalTests: this.results.simple?.summary?.totalTests || 0,
        passed: this.results.simple?.summary?.passed || 0,
        warnings: this.results.simple?.summary?.warnings || 0,
        failed: this.results.simple?.summary?.failed || 0,
        criticalIssues: analysis.criticalIssues.length,
        recommendations: analysis.recommendations.length
      }
    };

    // Save final report
    const reportPath = path.join(__dirname, 'final-test-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Final report saved to:', reportPath);
    
    return report;
  }

  async printFinalSummary(report) {
    console.log('\n🎯 FINAL TEST SUMMARY');
    console.log('======================');
    console.log(`Overall Status: ${report.summary.overallStatus.toUpperCase()}`);
    console.log(`Total Tests: ${report.summary.totalTests}`);
    console.log(`✅ Passed: ${report.summary.passed}`);
    console.log(`⚠️ Warnings: ${report.summary.warnings}`);
    console.log(`❌ Failed: ${report.summary.failed}`);
    console.log(`🚨 Critical Issues: ${report.summary.criticalIssues}`);
    
    if (report.analysis.criticalIssues.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:');
      report.analysis.criticalIssues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
    }
    
    if (report.analysis.recommendations.length > 0) {
      console.log('\n💡 RECOMMENDATIONS:');
      report.analysis.recommendations.forEach((rec, index) => {
        console.log(`  ${index + 1}. ${rec}`);
      });
    }
    
    console.log('\n📋 NEXT STEPS:');
    if (report.summary.overallStatus === 'success') {
      console.log('  ✅ System is working correctly!');
      console.log('  🎮 You can now play the game normally');
      console.log('  🔍 Monitor for any issues during gameplay');
    } else if (report.summary.overallStatus === 'partial') {
      console.log('  ⚠️ System is mostly working but has some issues');
      console.log('  🔧 Address the recommendations above');
      console.log('  🧪 Re-run tests after fixes');
    } else {
      console.log('  ❌ System has critical issues');
      console.log('  🚨 Fix critical issues before playing');
      console.log('  🔧 Follow all recommendations above');
    }
  }

  async runFinalTest() {
    try {
      console.log('🚀 Starting Final Comprehensive Daggerheart MUD Test');
      console.log('====================================================');
      
      // Run simple tests
      await this.runSimpleTests();
      
      // Generate final report
      const report = await this.generateFinalReport();
      
      // Print final summary
      await this.printFinalSummary(report);
      
      console.log('\n🎉 Final test completed!');
      return report;
      
    } catch (error) {
      console.error('❌ Final test failed:', error.message);
      console.error('Stack:', error.stack);
      throw error;
    }
  }
}

// Run the final test if this script is executed directly
if (require.main === module) {
  const runner = new FinalTestRunner();
  
  runner.runFinalTest()
    .then(report => {
      const exitCode = report.summary.overallStatus === 'success' ? 0 : 1;
      console.log(`\n🏁 Test completed with status: ${report.summary.overallStatus}`);
      process.exit(exitCode);
    })
    .catch(error => {
      console.error('\n💥 Final test failed:', error.message);
      process.exit(1);
    });
}

module.exports = { FinalTestRunner };
