const ExcelParser = require('./utils/excelParser.js');

// Test time format conversions
const tests = [
  '2 PM',
  '2:30 PM', 
  '9 AM',
  '9:15 AM',
  '12 PM',
  '12:30 AM',
  '1 AM'
];

console.log('✓ Time Format Conversions (12-hour → 24-hour):');
tests.forEach(time => {
  const result = ExcelParser.convertTo24Hour(time);
  console.log('  ' + time.padEnd(8) + ' → ' + result);
});

// Test event text parsing
console.log('\n✓ Event Text Parsing:');
const eventTexts = [
  'Anne - Tennis @ 2 PM - 3 PM',
  'Serena - Soccer @ 2:30 PM - 5 PM',
  'Chenlin - Wukong @ 7:20 PM - 8:30 PM'
];

eventTexts.forEach(text => {
  const event = ExcelParser.parseEventText(text, '2025-02-01', '2025-02');
  console.log('  ' + text);
  console.log('    → ' + event.users[0] + ' - ' + event.title + ' @ ' + event.startTime + ' - ' + event.endTime);
});
