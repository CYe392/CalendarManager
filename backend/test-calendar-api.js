/**
 * Test the calendar generation API endpoint
 * Run this after starting the server: node server.js
 */

const http = require('http');

function testCalendarAPI() {
  console.log('Testing Calendar Generation API...\n');

  // Test 1: Generate calendar for 2026
  testRequest({
    path: '/api/calendar/create',
    method: 'POST',
    body: {
      year: 2026,
      fileName: 'TestCalendar_2026.xlsx'
    },
    description: 'Generate calendar for 2026'
  });

  // Test 2: Generate calendar for 2027
  setTimeout(() => {
    testRequest({
      path: '/api/calendar/create',
      method: 'POST',
      body: {
        year: 2027,
        fileName: 'TestCalendar_2027.xlsx'
      },
      description: 'Generate calendar for 2027'
    });
  }, 500);

  // Test 3: Invalid year
  setTimeout(() => {
    testRequest({
      path: '/api/calendar/create',
      method: 'POST',
      body: {
        year: 1800  // Invalid year
      },
      description: 'Test invalid year (should fail)'
    });
  }, 1000);
}

function testRequest(options) {
  const body = JSON.stringify(options.body);
  
  const requestOptions = {
    hostname: 'localhost',
    port: 3000,
    path: options.path,
    method: options.method,
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body)
    }
  };

  const req = http.request(requestOptions, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log(`✓ ${options.description}`);
      const response = JSON.parse(data);
      if (response.success) {
        console.log(`  Year: ${response.year}`);
        console.log(`  File: ${response.filePath}`);
        console.log(`  Users: ${response.users.map(u => u.name).join(', ')}\n`);
      } else {
        console.log(`  Error: ${response.error}\n`);
      }
    });
  });

  req.on('error', (error) => {
    console.error(`✗ ${options.description}`);
    console.error(`  Error: ${error.message}`);
    console.error(`  Make sure server is running on port 3000\n`);
  });

  req.write(body);
  req.end();
}

// Run tests
testCalendarAPI();

console.log('Sending requests to http://localhost:3000/api/calendar/create');
console.log('(Make sure server is running: node server.js)\n');
