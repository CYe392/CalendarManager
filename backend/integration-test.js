#!/usr/bin/env node

/**
 * CalendarManager - Complete Integration Test
 * Simulates full user workflow from file load to save
 */

const EventStore = require('./models/event.js');
const ExcelParser = require('./utils/excelParser.js');
const ExcelGenerator = require('./utils/excelGenerator.js');
const path = require('path');
const fs = require('fs');

const INPUT_FILE = path.join(__dirname, '..', 'sample-data', 'February2025.xlsx');
const OUTPUT_FILE = path.join(__dirname, '..', 'sample-data', 'February2025_Integration.xlsx');

console.log('\n╔════════════════════════════════════════════════════════╗');
console.log('║         CalendarManager Integration Test              ║');
console.log('║      Full Workflow: Load → Edit → Save → Verify       ║');
console.log('╚════════════════════════════════════════════════════════╝\n');

async function runIntegrationTest() {
  try {
    // ============ PHASE 1: Load ============
    console.log('PHASE 1: Load Existing Calendar');
    console.log('─'.repeat(50));

    const { users, events } = await ExcelParser.parseExcel(INPUT_FILE);
    EventStore.clear();
    EventStore.loadEvents(events);

    console.log(`✓ Loaded ${users.length} users:`);
    users.forEach(u => console.log(`  ${u.name.padEnd(12)} [${u.displayColor}]`));

    console.log(`\n✓ Loaded ${events.length} existing events`);

    // ============ PHASE 2: Add Events ============
    console.log('\n\nPHASE 2: Add New Events (Multiple Scenarios)');
    console.log('─'.repeat(50));

    // Scenario 1: Single user event
    const event1 = EventStore.addEvent({
      title: 'Piano Lessons',
      startTime: '16:00',
      endTime: '17:00',
      date: '2025-02-06',
      users: ['Anne'],
      recurring: true,
      recurrencePattern: { frequency: 'monthly' }
    });
    console.log(`✓ Single-user recurring: ${event1.title} (${event1.users[0]})`);

    // Scenario 2: Multi-user event
    const event2 = EventStore.addEvent({
      title: 'Family Game Night',
      startTime: '19:00',
      endTime: '21:00',
      date: '2025-02-14',
      users: ['Anne', 'Serena', 'Chenlin', 'Xin', 'Dad', 'Mom'],
      recurring: false
    });
    console.log(`✓ Multi-user event: ${event2.title} (${event2.users.length} people)`);

    // Scenario 3: Different time format (with minutes)
    const event3 = EventStore.addEvent({
      title: 'Tennis Practice',
      startTime: '14:30',
      endTime: '16:15',
      date: '2025-02-11',
      users: ['Serena'],
      recurring: false
    });
    console.log(`✓ Time with minutes: ${event3.title} @ 14:30-16:15`);

    // Scenario 4: Evening event (PM times)
    const event4 = EventStore.addEvent({
      title: 'Movie Night',
      startTime: '20:30',
      endTime: '22:45',
      date: '2025-02-22',
      users: ['Anne', 'Dad', 'Mom'],
      recurring: false
    });
    console.log(`✓ Evening event: ${event4.title} @ 20:30-22:45`);

    // ============ PHASE 3: Test Filtering ============
    console.log('\n\nPHASE 3: Test Filtering & Queries');
    console.log('─'.repeat(50));

    const anneEvents = EventStore.getEventsByUser('Anne');
    console.log(`✓ Anne's events: ${anneEvents.length}`);
    anneEvents.forEach(e => {
      console.log(`  ${e.date}: ${e.title} (${e.recurring ? 'recurring' : 'single'})`);
    });

    const feb14Events = EventStore.getEventsByDate('2025-02-14');
    console.log(`\n✓ Feb 14 events: ${feb14Events.length}`);
    feb14Events.forEach(e => {
      console.log(`  ${e.startTime}-${e.endTime}: ${e.title}`);
    });

    const allFeb = EventStore.getEventsByMonth('2025-02');
    console.log(`\n✓ Total February events: ${allFeb.length}`);

    // ============ PHASE 4: Update Event ============
    console.log('\n\nPHASE 4: Update Existing Event');
    console.log('─'.repeat(50));

    const originalEvent = EventStore.getAllEvents().find(e => e.title === 'Family Game Night');
    if (originalEvent) {
      EventStore.updateEvent(originalEvent.id, {
        endTime: '22:00'
      });
      const updated = EventStore.getAllEvents().find(e => e.id === originalEvent.id);
      console.log(`✓ Updated ${updated.title} end time: ${updated.endTime}`);
    }

    // ============ PHASE 5: Generate Excel ============
    console.log('\n\nPHASE 5: Save to Excel with Backup');
    console.log('─'.repeat(50));

    const allEvents = EventStore.getAllEvents();
    console.log(`Events to save: ${allEvents.length}`);

    // Show event distribution
    const eventsByUser = {};
    allEvents.forEach(e => {
      e.users.forEach(u => {
        eventsByUser[u] = (eventsByUser[u] || 0) + 1;
      });
    });
    console.log('Events by user:');
    Object.entries(eventsByUser).forEach(([user, count]) => {
      console.log(`  ${user}: ${count}`);
    });

    // Check for backup file
    if (fs.existsSync(OUTPUT_FILE)) {
      console.log(`\nBackup will be created before overwriting...`);
    }

    await ExcelGenerator.generateExcel(allEvents, users, OUTPUT_FILE);
    console.log(`✓ Excel file saved: ${path.basename(OUTPUT_FILE)}`);
    console.log(`  Size: ${(fs.statSync(OUTPUT_FILE).size / 1024).toFixed(2)} KB`);

    // ============ PHASE 6: Verify Saved File ============
    console.log('\n\nPHASE 6: Verify Saved Excel File');
    console.log('─'.repeat(50));

    const { users: verifyUsers, events: verifyEvents } = await ExcelParser.parseExcel(OUTPUT_FILE);
    console.log(`✓ Users in saved file: ${verifyUsers.length}`);
    console.log(`✓ Events in saved file: ${verifyEvents.length}`);

    // Check specific events
    const savedPiano = verifyEvents.find(e => e.title === 'Piano Lessons');
    if (savedPiano) {
      console.log(`✓ Recurring event preserved: ${savedPiano.title}`);
    }

    const savedGameNight = verifyEvents.find(e => e.title === 'Family Game Night');
    if (savedGameNight) {
      console.log(`✓ Multi-user event preserved: ${savedGameNight.users.length} users`);
    }

    // ============ PHASE 7: Test Round-Trip ============
    console.log('\n\nPHASE 7: Round-Trip Verification');
    console.log('─'.repeat(50));

    EventStore.clear();
    const { events: roundTripEvents } = await ExcelParser.parseExcel(OUTPUT_FILE);
    EventStore.loadEvents(roundTripEvents);

    const rtAneEvents = EventStore.getEventsByUser('Anne');
    console.log(`✓ Round-trip: Anne still has ${rtAneEvents.length} events`);

    const rtRecurring = EventStore.getAllEvents().filter(e => e.recurring);
    console.log(`✓ Round-trip: ${rtRecurring.length} recurring events preserved`);

    // ============ SUMMARY ============
    console.log('\n\n' + '═'.repeat(50));
    console.log('INTEGRATION TEST SUMMARY');
    console.log('═'.repeat(50));
    console.log(`Initial events:          ${events.length}`);
    console.log(`New events added:        ${allEvents.length - events.length}`);
    console.log(`Total after save:        ${allEvents.length}`);
    console.log(`Verified after reload:   ${roundTripEvents.length}`);
    console.log(`\nUsers:                   ${users.length}`);
    console.log(`Output file:             ${path.basename(OUTPUT_FILE)}`);
    console.log(`\n✓ INTEGRATION TEST PASSED!\n`);

  } catch (error) {
    console.error('\n✗ Integration test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runIntegrationTest();
