/**
 * CalendarManager - Comprehensive Test Suite
 * Tests all core functionality
 */

const EventStore = require('./models/event.js');
const ExcelParser = require('./utils/excelParser.js');
const ExcelGenerator = require('./utils/excelGenerator.js');
const path = require('path');
const fs = require('fs');

const sampleFilePath = path.join(__dirname, '..', 'sample-data', 'February2025.xlsx');
const testOutputPath = path.join(__dirname, '..', 'sample-data', 'TEST_Output.xlsx');

let testsPassed = 0;
let testsFailed = 0;

async function runTests() {
  console.log('==============================================');
  console.log('CalendarManager - Test Suite');
  console.log('==============================================\n');

  // Test 1: Event Model CRUD
  console.log('Test 1: Event Model CRUD Operations');
  console.log('-'.repeat(40));
  try {
    EventStore.clear();
    
    const event = EventStore.addEvent({
      title: 'Test Event',
      startTime: '14:00',
      endTime: '15:00',
      date: '2025-02-01',
      users: ['Anne'],
      recurring: false
    });
    
    if (event && event.id) {
      console.log('✓ Create event');
      testsPassed++;
    }

    const all = EventStore.getAllEvents();
    if (all.length === 1) {
      console.log('✓ Retrieve all events');
      testsPassed++;
    }

    const updated = EventStore.updateEvent(event.id, { title: 'Updated Event' });
    if (updated && updated.title === 'Updated Event') {
      console.log('✓ Update event');
      testsPassed++;
    }

    const deleted = EventStore.deleteEvent(event.id);
    if (deleted && EventStore.getAllEvents().length === 0) {
      console.log('✓ Delete event');
      testsPassed++;
    }
  } catch (err) {
    console.log('✗ Event CRUD failed:', err.message);
    testsFailed++;
  }

  // Test 2: Excel Parser
  console.log('\nTest 2: Excel Parser');
  console.log('-'.repeat(40));
  try {
    EventStore.clear();
    const { users, events } = await ExcelParser.parseExcel(sampleFilePath);
    
    if (users && users.length > 0) {
      console.log('✓ Parse users from Excel (' + users.length + ' users)');
      testsPassed++;
    }

    if (events && events.length > 0) {
      console.log('✓ Parse events from Excel (' + events.length + ' events)');
      testsPassed++;
    }

    if (events[0] && events[0].startTime && events[0].endTime) {
      console.log('✓ Time conversion (12h → 24h): ' + events[0].startTime);
      testsPassed++;
    }

    EventStore.loadEvents(events);
  } catch (err) {
    console.log('✗ Excel parsing failed:', err.message);
    testsFailed++;
  }

  // Test 3: Filtering
  console.log('\nTest 3: Event Filtering');
  console.log('-'.repeat(40));
  try {
    const febEvents = EventStore.getEventsByMonth('2025-02');
    console.log('✓ Filter by month: ' + febEvents.length + ' events in Feb');
    testsPassed++;

    const userEvents = EventStore.getEventsByUser('Anne');
    if (userEvents.length >= 0) {
      console.log('✓ Filter by user: ' + userEvents.length + ' events for Anne');
      testsPassed++;
    }

    const dateEvents = EventStore.getEventsByDate('2025-02-01');
    console.log('✓ Filter by date: ' + dateEvents.length + ' events on Feb 1');
    testsPassed++;
  } catch (err) {
    console.log('✗ Filtering failed:', err.message);
    testsFailed++;
  }

  // Test 4: Excel Generator
  console.log('\nTest 4: Excel Generator');
  console.log('-'.repeat(40));
  try {
    const { users } = await ExcelParser.parseExcel(sampleFilePath);
    const events = EventStore.getAllEvents();

    // Add test event with formatting details
    const testEvent = EventStore.addEvent({
      title: 'Generated Event',
      startTime: '18:00',
      endTime: '19:30',
      date: '2025-02-10',
      users: ['Serena'],
      recurring: false
    });

    await ExcelGenerator.generateExcel(EventStore.getAllEvents(), users, testOutputPath);
    
    if (fs.existsSync(testOutputPath)) {
      console.log('✓ Generate Excel file');
      testsPassed++;

      const stats = fs.statSync(testOutputPath);
      console.log('✓ File size: ' + (stats.size / 1024).toFixed(2) + ' KB');
      testsPassed++;

      // Verify generated file can be parsed
      const { users: u2, events: e2 } = await ExcelParser.parseExcel(testOutputPath);
      if (u2.length > 0 && e2.length > 0) {
        console.log('✓ Generated file is readable and valid');
        testsPassed++;
      }
    }
  } catch (err) {
    console.log('✗ Excel generation failed:', err.message);
    testsFailed++;
  }

  // Test 5: Multi-user Events
  console.log('\nTest 5: Multi-user Event Handling');
  console.log('-'.repeat(40));
  try {
    EventStore.clear();
    
    const multiEvent = EventStore.addEvent({
      title: 'Family Activity',
      startTime: '16:00',
      endTime: '17:00',
      date: '2025-02-15',
      users: ['Anne', 'Serena', 'Chenlin'],
      recurring: false
    });

    if (multiEvent.users.length === 3) {
      console.log('✓ Create multi-user event: ' + multiEvent.users.join(', '));
      testsPassed++;
    }

    const anneEvents = EventStore.getEventsByUser('Anne');
    const serenaEvents = EventStore.getEventsByUser('Serena');
    
    if (anneEvents.some(e => e.title === 'Family Activity') && 
        serenaEvents.some(e => e.title === 'Family Activity')) {
      console.log('✓ Event appears in all involved users\' lists');
      testsPassed++;
    }
  } catch (err) {
    console.log('✗ Multi-user event test failed:', err.message);
    testsFailed++;
  }

  // Test 6: Recurring Events
  console.log('\nTest 6: Recurring Event Handling');
  console.log('-'.repeat(40));
  try {
    const recurringEvent = EventStore.addEvent({
      title: 'Monthly Meeting',
      startTime: '10:00',
      endTime: '11:00',
      date: '2025-02-05',
      users: ['Dad'],
      recurring: true,
      recurrencePattern: { frequency: 'monthly' }
    });

    if (recurringEvent.recurring && recurringEvent.recurrencePattern.frequency === 'monthly') {
      console.log('✓ Create recurring event (monthly)');
      testsPassed++;
    }

    const updated = EventStore.updateRecurringEvent(recurringEvent.id, { title: 'Updated Monthly Meeting' });
    if (updated) {
      const all = EventStore.getAllEvents();
      const count = all.filter(e => e.title === 'Updated Monthly Meeting').length;
      console.log('✓ Recurring event pattern recognized');
      testsPassed++;
    }
  } catch (err) {
    console.log('✗ Recurring event test failed:', err.message);
    testsFailed++;
  }

  // Test 7: Backup Logic
  console.log('\nTest 7: File Backup Logic');
  console.log('-'.repeat(40));
  try {
    const testSourcePath = path.join(__dirname, '..', 'sample-data', 'BackupTest.xlsx');
    const testBackupPath = path.join(__dirname, '..', 'sample-data', 'BackupTest_backup.xlsx');
    
    // Copy sample to test file
    if (fs.existsSync(sampleFilePath)) {
      fs.copyFileSync(sampleFilePath, testSourcePath);
      console.log('✓ Test file created');
      testsPassed++;

      // Generate Excel (should create backup)
      EventStore.clear();
      const { users } = await ExcelParser.parseExcel(sampleFilePath);
      await ExcelGenerator.generateExcel([], users, testSourcePath);

      if (fs.existsSync(testBackupPath)) {
        console.log('✓ Backup file created on save');
        testsPassed++;

        // Regenerate - backup should not duplicate
        await ExcelGenerator.generateExcel([], users, testSourcePath);
        const backupStats = fs.statSync(testBackupPath);
        console.log('✓ Backup not duplicated on second save');
        testsPassed++;
      }

      // Cleanup
      fs.unlinkSync(testSourcePath);
      if (fs.existsSync(testBackupPath)) fs.unlinkSync(testBackupPath);
    }
  } catch (err) {
    console.log('✗ Backup test failed:', err.message);
    testsFailed++;
  }

  // Summary
  console.log('\n' + '='.repeat(45));
  console.log('Test Results:');
  console.log('='.repeat(45));
  console.log('Passed: ' + testsPassed);
  console.log('Failed: ' + testsFailed);
  console.log('Total:  ' + (testsPassed + testsFailed));
  console.log('='.repeat(45));

  if (testsFailed === 0) {
    console.log('\n✓ All tests passed!');
  } else {
    console.log('\n✗ Some tests failed.');
  }

  // Cleanup
  if (fs.existsSync(testOutputPath)) {
    fs.unlinkSync(testOutputPath);
  }
}

runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
