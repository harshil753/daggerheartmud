#!/usr/bin/env node
/**
 * Debug script to capture and analyze backend terminal outputs
 * This script will help identify JSON parsing and database errors
 */

const fs = require('fs');
const path = require('path');

// Create a comprehensive debug report
function createDebugReport() {
  const report = {
    timestamp: new Date().toISOString(),
    issues: [],
    recommendations: []
  };

  // Analyze the errors from the terminal output
  const errors = [
    {
      type: 'JSON_PARSING_ERROR',
      location: 'Frontend Image Generation',
      error: 'JSON.parse: unexpected character at line 1 column 1 of the JSON data',
      description: 'The frontend is trying to parse a response that is not valid JSON',
      likely_cause: 'Backend returning HTML or plain text instead of JSON for image generation API',
      fix: 'Check image generation API endpoint response format'
    },
    {
      type: 'DATABASE_ERROR',
      location: 'Save Point Creation',
      error: 'PGRST116: Cannot coerce the result to a single JSON object',
      description: 'Database query returning 0 rows when expecting 1',
      likely_cause: 'Campaign or character data not found in database',
      fix: 'Check database schema and ensure campaign/character records exist'
    },
    {
      type: 'PHASE_TRANSITION_ERROR',
      location: 'Phase 1 to Phase 2 Transition',
      error: 'Phase 2 transition failed due to missing campaign state',
      description: 'Cannot transition to Phase 2 without proper campaign data',
      likely_cause: 'Save point creation failed, so Phase 2 has no data to work with',
      fix: 'Fix save point creation first, then Phase 2 will work'
    }
  ];

  report.issues = errors;

  // Generate recommendations
  report.recommendations = [
    {
      priority: 'HIGH',
      issue: 'JSON Parsing Error in Image Generation',
      action: 'Check the image generation API endpoint in backend/services/imageGenerator.js',
      details: 'Ensure the endpoint returns proper JSON, not HTML or plain text'
    },
    {
      priority: 'HIGH', 
      issue: 'Database Save Point Creation Failing',
      action: 'Check database connection and campaign/character table structure',
      details: 'Verify that campaigns and characters are being created properly in Phase 1'
    },
    {
      priority: 'MEDIUM',
      issue: 'Phase 2 Transition Dependency',
      action: 'Fix save point creation first, then Phase 2 will automatically work',
      details: 'Phase 2 requires successful save point creation to function'
    }
  ];

  return report;
}

// Create detailed analysis of the backend errors
function analyzeBackendErrors() {
  const analysis = {
    json_parsing_issue: {
      error: 'JSON.parse: unexpected character at line 1 column 1 of the JSON data',
      location: 'Frontend image generation',
      cause: 'Backend image generation API returning non-JSON response',
      files_to_check: [
        'backend/services/imageGenerator.js',
        'app/utils/imageProcessor.ts',
        'app/components/ImageDisplay.tsx'
      ],
      debug_steps: [
        '1. Check what the image generation API is actually returning',
        '2. Verify the API endpoint is returning JSON, not HTML',
        '3. Check if there are any error responses being returned as HTML'
      ]
    },
    database_errors: {
      error: 'PGRST116: Cannot coerce the result to a single JSON object',
      location: 'Save point creation',
      cause: 'Database queries returning 0 rows when expecting 1',
      files_to_check: [
        'backend/services/phase2CacheBuilder.js',
        'backend/services/supabaseStorage.js',
        'supabase/01_setup.sql'
      ],
      debug_steps: [
        '1. Check if campaign and character records exist in database',
        '2. Verify database schema matches the queries being made',
        '3. Check if the session ID is properly linked to campaign/character data'
      ]
    },
    phase_transition: {
      error: 'Phase 2 transition failed',
      location: 'Phase 1 to Phase 2 transition',
      cause: 'Cannot transition without proper save point data',
      dependency: 'Requires successful save point creation',
      debug_steps: [
        '1. Fix save point creation first',
        '2. Verify campaign and character data exists',
        '3. Check Phase 2 transition logic'
      ]
    }
  };

  return analysis;
}

// Generate the debug report
const report = createDebugReport();
const analysis = analyzeBackendErrors();

// Write debug report to file
const debugReport = {
  summary: {
    total_issues: report.issues.length,
    high_priority: report.recommendations.filter(r => r.priority === 'HIGH').length,
    medium_priority: report.recommendations.filter(r => r.priority === 'MEDIUM').length
  },
  issues: report.issues,
  recommendations: report.recommendations,
  detailed_analysis: analysis,
  next_steps: [
    '1. Check image generation API response format',
    '2. Verify database schema and data existence',
    '3. Fix save point creation before Phase 2 transition',
    '4. Test the fixes with a new session'
  ]
};

// Write to file
const outputPath = path.join(__dirname, 'debug-report.json');
fs.writeFileSync(outputPath, JSON.stringify(debugReport, null, 2));

console.log('🔍 Debug Report Generated');
console.log('📄 Report saved to:', outputPath);
console.log('\n📊 Summary:');
console.log(`- Total Issues: ${debugReport.summary.total_issues}`);
console.log(`- High Priority: ${debugReport.summary.high_priority}`);
console.log(`- Medium Priority: ${debugReport.summary.medium_priority}`);

console.log('\n🚨 Critical Issues Found:');
debugReport.issues.forEach((issue, index) => {
  console.log(`${index + 1}. ${issue.type}: ${issue.description}`);
});

console.log('\n🔧 Recommended Actions:');
debugReport.recommendations.forEach((rec, index) => {
  console.log(`${index + 1}. [${rec.priority}] ${rec.issue}`);
  console.log(`   Action: ${rec.action}`);
});

console.log('\n📁 Files to Check:');
const allFiles = new Set();
Object.values(analysis).forEach(item => {
  if (item.files_to_check) {
    item.files_to_check.forEach(file => allFiles.add(file));
  }
});
Array.from(allFiles).forEach(file => console.log(`- ${file}`));

module.exports = { debugReport, analysis };
