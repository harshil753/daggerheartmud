# Daggerheart MUD Automated Testing

This directory contains comprehensive automated tests for the Daggerheart MUD game system.

## Overview

The test suite includes:
- **Selenium WebDriver tests** - Automated browser testing
- **Backend log monitoring** - Captures and analyzes server logs
- **Comprehensive reporting** - Combines frontend and backend test results

## Prerequisites

1. **Frontend server running on port 3000**
2. **Backend server running on port 3001**
3. **Node.js and npm installed**
4. **Chrome browser installed**

## Quick Start

### 1. Setup Test Environment

```bash
node setup-test-environment.js
```

This will:
- Install required dependencies (selenium-webdriver, chromedriver)
- Create test scripts
- Check server availability

### 2. Run Comprehensive Tests

```bash
node run-comprehensive-test.js
```

This will:
- Start backend log monitoring
- Run Selenium browser tests
- Generate combined test report

## Test Components

### Selenium Game Tests (`selenium-game-test.js`)

Automated browser testing that:
- Navigates to the game interface
- Starts guest mode
- Tests various game commands
- Captures AI responses
- Tests image generation
- Tests database operations

**Test Commands:**
- `start game`
- `create character`
- `look around`
- `inventory`
- `stats`
- `help`
- `move north`
- `talk to npc`
- `attack goblin`
- `rest`
- `save game`

### Backend Log Monitor (`backend-log-monitor.js`)

Monitors backend server for:
- JSON parsing errors
- Database errors (PGRST116)
- Image generation errors
- Phase transition failures
- Network issues

### Comprehensive Test Runner (`run-comprehensive-test.js`)

Coordinates all tests and generates:
- Combined test reports
- Issue identification
- Recommendations for fixes

## Test Reports

The test suite generates several report files:

- `test-report.json` - Selenium test results
- `backend-log-report.json` - Backend monitoring results
- `comprehensive-test-report.json` - Combined analysis

## Common Issues and Fixes

### JSON Parsing Errors
```
Error: JSON.parse: unexpected character at line 1 column 1
```
**Fix:** Check image generation API response format

### Database Errors
```
Error: PGRST116: Cannot coerce the result to a single JSON object
```
**Fix:** Verify database schema and campaign/character data creation

### Image Generation Failures
```
Error: No image data returned from Gemini
```
**Fix:** Check Gemini API configuration and model settings

### Phase Transition Issues
```
Error: Phase 2 transition failed
```
**Fix:** Ensure save point creation works before Phase 2

## Manual Testing

If automated tests fail, you can run manual tests:

1. **Start both servers:**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm start
   
   # Terminal 2 - Frontend  
   cd . && npm run dev
   ```

2. **Open browser to http://localhost:3000**

3. **Test game flow manually:**
   - Click "Play as Guest"
   - Send various commands
   - Check browser console for errors
   - Check backend terminal for errors

## Troubleshooting

### Chrome WebDriver Issues
```bash
# Update ChromeDriver
npm install chromedriver@latest
```

### Port Conflicts
```bash
# Check what's using ports 3000/3001
netstat -ano | findstr :3000
netstat -ano | findstr :3001
```

### Permission Issues
```bash
# Run as administrator on Windows
# Or use sudo on Linux/Mac
```

## Test Configuration

### Customizing Test Commands

Edit `selenium-game-test.js` to modify test commands:

```javascript
const testCommands = [
  'start game',
  'create character',
  // Add your custom commands here
];
```

### Customizing Error Detection

Edit `backend-log-monitor.js` to add new error patterns:

```javascript
const errorPatterns = [
  /JSON\.parse.*unexpected character/,
  /PGRST116.*Cannot coerce/,
  // Add your custom patterns here
];
```

## Continuous Integration

To integrate with CI/CD:

```bash
# Install dependencies
npm install

# Run tests
node run-comprehensive-test.js

# Check exit code
echo $?
```

## Support

If you encounter issues:

1. Check that both servers are running
2. Verify Chrome browser is installed
3. Check test reports for specific errors
4. Review backend terminal output
5. Check browser console for frontend errors
