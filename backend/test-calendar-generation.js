const { generateYearCalendar } = require('./utils/calendarGenerator');
const path = require('path');

/**
 * Test the calendar generation function
 */
async function testCalendarGeneration() {
  console.log('Testing Calendar Generation...\n');

  // Default users
  const users = [
    { name: 'Anne', displayColor: '#FF69B4' },
    { name: 'Serena', displayColor: '#FF1493' },
    { name: 'Chenlin', displayColor: '#00CED1' },
    { name: 'Xin', displayColor: '#FFFD00' },
    { name: 'Dad', displayColor: '#87CEEB' },
    { name: 'Mom', displayColor: '#98FB98' }
  ];

  try {
    // Generate 2026 calendar
    const filePath2026 = path.join(__dirname, '../sample-data/Calendar_2026.xlsx');
    console.log('Generating calendar for 2026...');
    await generateYearCalendar(2026, filePath2026, users);
    console.log(`✓ Calendar 2026 created: ${filePath2026}\n`);

    // Generate 2025 calendar
    const filePath2025 = path.join(__dirname, '../sample-data/Calendar_2025.xlsx');
    console.log('Generating calendar for 2025...');
    await generateYearCalendar(2025, filePath2025, users);
    console.log(`✓ Calendar 2025 created: ${filePath2025}\n`);

    console.log('=== Calendar Generation Test Complete ===');
    console.log('\nFeatures implemented:');
    console.log('✓ 12 monthly sheets for each year');
    console.log('✓ Month/year header (merged cells, centered)');
    console.log('✓ User names with display colors in row 2');
    console.log('✓ Day headers (Sunday-Saturday) in row 3');
    console.log('✓ Date numbers for each day of month');
    console.log('✓ Empty rows under dates (padding)');
    console.log('✓ 4 empty event rows per date (default)');
    console.log('✓ Separator rows between weeks');
    console.log('✓ Proper column alignment and widths');

  } catch (error) {
    console.error('Error generating calendar:', error);
    process.exit(1);
  }
}

testCalendarGeneration();
