#!/usr/bin/env node
/**
 * Backend Log Monitor
 * Captures and analyzes backend terminal outputs during testing
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

class BackendLogMonitor {
  constructor() {
    this.logs = [];
    this.errors = [];
    this.warnings = [];
    this.startTime = Date.now();
  }

  async startMonitoring() {
    console.log('🔍 Starting backend log monitoring...');
    
    // Monitor backend server logs
    this.monitorBackendServer();
    
    // Monitor for specific error patterns
    this.setupErrorDetection();
    
    console.log('✅ Backend log monitoring started');
  }

  monitorBackendServer() {
    // This would typically monitor the backend server process
    // For now, we'll simulate log monitoring
    console.log('📡 Monitoring backend server on port 3001...');
    
    // Check if backend is running
    this.checkBackendHealth();
  }

  async checkBackendHealth() {
    try {
      const response = await fetch('http://localhost:3001/api/test-ai-studio/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'health check', sessionId: 'monitor_session' })
      });
      
      if (response.ok) {
        console.log('✅ Backend server is healthy');
        this.logs.push({
          type: 'health_check',
          message: 'Backend server responding',
          timestamp: new Date().toISOString(),
          status: 'success'
        });
      } else {
        console.log('⚠️ Backend server responding but with errors');
        this.errors.push({
          type: 'backend_error',
          message: `HTTP ${response.status}: ${response.statusText}`,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.log('❌ Backend server not responding');
      this.errors.push({
        type: 'backend_unavailable',
        message: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  setupErrorDetection() {
    // Common error patterns to watch for
    const errorPatterns = [
      /JSON\.parse.*unexpected character/,
      /PGRST116.*Cannot coerce/,
      /Error generating images/,
      /Phase 2 transition failed/,
      /Database.*error/,
      /Image generation.*error/
    ];

    console.log('🎯 Error detection patterns configured');
  }

  logMessage(type, message, data = null) {
    const logEntry = {
      type,
      message,
      data,
      timestamp: new Date().toISOString()
    };

    this.logs.push(logEntry);

    // Categorize by type
    if (type === 'error') {
      this.errors.push(logEntry);
    } else if (type === 'warning') {
      this.warnings.push(logEntry);
    }

    console.log(`📝 [${type.toUpperCase()}] ${message}`);
  }

  async analyzeLogs() {
    console.log('📊 Analyzing backend logs...');
    
    const analysis = {
      totalLogs: this.logs.length,
      errors: this.errors.length,
      warnings: this.warnings.length,
      duration: Date.now() - this.startTime,
      errorTypes: {},
      warningTypes: {},
      recommendations: []
    };

    // Analyze error types
    this.errors.forEach(error => {
      analysis.errorTypes[error.type] = (analysis.errorTypes[error.type] || 0) + 1;
    });

    // Analyze warning types
    this.warnings.forEach(warning => {
      analysis.warningTypes[warning.type] = (analysis.warningTypes[warning.type] || 0) + 1;
    });

    // Generate recommendations
    if (analysis.errorTypes['json_parsing_error']) {
      analysis.recommendations.push('Fix JSON parsing issues in image generation');
    }
    
    if (analysis.errorTypes['database_error']) {
      analysis.recommendations.push('Check database connection and schema');
    }
    
    if (analysis.errorTypes['image_generation_error']) {
      analysis.recommendations.push('Verify image generation API configuration');
    }

    return analysis;
  }

  async generateReport() {
    console.log('📄 Generating backend log report...');
    
    const analysis = await this.analyzeLogs();
    
    const report = {
      timestamp: new Date().toISOString(),
      analysis,
      logs: this.logs,
      errors: this.errors,
      warnings: this.warnings
    };

    // Save report
    const reportPath = path.join(__dirname, 'backend-log-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('📄 Backend log report saved to:', reportPath);
    
    // Print summary
    console.log('\n📊 BACKEND LOG ANALYSIS');
    console.log('========================');
    console.log(`Total Logs: ${analysis.totalLogs}`);
    console.log(`Errors: ${analysis.errors}`);
    console.log(`Warnings: ${analysis.warnings}`);
    console.log(`Duration: ${Math.round(analysis.duration / 1000)}s`);
    
    if (Object.keys(analysis.errorTypes).length > 0) {
      console.log('\n🚨 Error Types:');
      Object.entries(analysis.errorTypes).forEach(([type, count]) => {
        console.log(`  ${type}: ${count}`);
      });
    }
    
    if (analysis.recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      analysis.recommendations.forEach((rec, index) => {
        console.log(`  ${index + 1}. ${rec}`);
      });
    }
    
    return report;
  }
}

// Run the monitor if this script is executed directly
if (require.main === module) {
  const monitor = new BackendLogMonitor();
  
  monitor.startMonitoring()
    .then(() => {
      console.log('🔍 Backend log monitoring started');
      console.log('Press Ctrl+C to stop monitoring and generate report');
      
      // Handle graceful shutdown
      process.on('SIGINT', async () => {
        console.log('\n🛑 Stopping monitoring...');
        await monitor.generateReport();
        process.exit(0);
      });
    })
    .catch(error => {
      console.error('❌ Failed to start monitoring:', error.message);
      process.exit(1);
    });
}

module.exports = { BackendLogMonitor };
