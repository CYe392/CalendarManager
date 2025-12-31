#!/usr/bin/env node

/**
 * CalendarManager - Demo & Setup Script
 * Shows the application workflow from initialization to save
 */

const EventStore = require('./models/event.js');
const ExcelParser = require('./utils/excelParser.js');
const ExcelGenerator = require('./utils/excelGenerator.js');
const path = require('path');
const fs = require('fs');

const sampleFilePath = path.join(__dirname, '..', 'sample-data', 'February2025.xlsx');
const demoOutputPath = path.join(__dirname, '..', 'sample-data', 'February2025_Demo.xlsx');

async function runDemo() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║           CalendarManager - Live Demo                 ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    // Step 1: Load existing Excel file
    console.log('STEP 1: Loading Existing Calendar from Excel');
    console.log('─'.repeat(50));
    console.log('File: ' + sampleFilePath);
    
    const { users, events } = await ExcelParser.parseExcel(sampleFilePath);
    EventStore.loadEvents(events);

    console.log('✓ Loaded ' + users.length + ' users');
    users.forEach(u => console.log('  • ' + u.name + ' (' + u.displayColor + ')'));
    
    console.log('✓ Loaded ' + events.length + ' events');
    events.slice(0, 3).forEach(e => {
      console.log('  • ' + formatTime(e.startTime) + ' - ' + e.title + ' (' + e.users[0] + ')');
    });
    if (events.length > 3) console.log('  ... and ' + (events.length - 3) + ' more');

    // Step 2: Demonstrate user interactions
    console.log('\n\nSTEP 2: Adding New Events via App');
    console.log('─'.repeat(50));

    const newEvents = [
      {
        title: 'Family Dinner',
        startTime: '18:00',
        endTime: '19:30',
        date: '2025-02-10',
        users: ['Anne', 'Serena', 'Dad', 'Mom'],
        recurring: false
      },
      {
        title: 'Math Class',
        startTime: '16:00',
        endTime: '17:00',
        date: '2025-02-12',
        users: ['Chenlin'],
        recurring: true,
        recurrencePattern: { frequency: 'monthly' }
      },
      {
        title: 'Team Volleyball',
        startTime: '19:00',
        endTime: '20:30',
        date: '2025-02-08',
        users: ['Xin', 'Anne'],
        recurring: false
      }
    ];

    newEvents.forEach(e => {
      const event = EventStore.addEvent(e);
      console.log('✓ Added: ' + e.title + ' (' + e.users.join(', ') + ')');
      if (e.recurring) console.log('  (Recurring monthly)');
    });

    // Step 3: Demonstrate filtering
    console.log('\n\nSTEP 3: Filtering Events');
    console.log('─'.repeat(50));

    const anneEvents = EventStore.getEventsByUser('Anne');
    console.log('Anne\'s events (' + anneEvents.length + ' total):');
    anneEvents.forEach(e => {
      console.log('  • ' + e.date + ': ' + e.title + ' @ ' + formatTime(e.startTime));
    });

    const feb10Events = EventStore.getEventsByDate('2025-02-10');
    console.log('\nEvents on Feb 10, 2025 (' + feb10Events.length + ' total):');
    feb10Events.forEach(e => {
      console.log('  • ' + formatTime(e.startTime) + ': ' + e.title + ' (' + e.users.join(', ') + ')');
    });

    // Step 4: Demonstrate updates
    console.log('\n\nSTEP 4: Updating Events');
    console.log('─'.repeat(50));

    const familyDinnerEvent = EventStore.getAllEvents().find(e => e.title === 'Family Dinner');
    if (familyDinnerEvent) {
      EventStore.updateEvent(familyDinnerEvent.id, {
        endTime: '20:00'
      });
      console.log('✓ Updated Family Dinner end time to 8 PM');
    }

    // Step 5: Generate updated Excel
    console.log('\n\nSTEP 5: Saving Back to Excel');
    console.log('─'.repeat(50));
    console.log('Regenerating Excel file with all changes...');
    
    const allEvents = EventStore.getAllEvents();
    console.log('• Total events to save: ' + allEvents.length);

    // Show backup notice
    if (fs.existsSync(demoOutputPath)) {
      console.log('• Creating backup: ' + demoOutputPath + ' → ' + demoOutputPath + '_backup.xlsx');
    }

    await ExcelGenerator.generateExcel(allEvents, users, demoOutputPath);
    console.log('✓ Excel file saved successfully');

    // Verify the file
    const { users: u2, events: e2 } = await ExcelParser.parseExcel(demoOutputPath);
    console.log('✓ Verification: ' + u2.length + ' users, ' + e2.length + ' events in saved file');

    // Step 6: Show summary
    console.log('\n\nSTEP 6: Summary');
    console.log('─'.repeat(50));
    console.log('Original events: ' + events.length);
    console.log('New events added: ' + newEvents.length);
    console.log('Total events: ' + allEvents.length);
    console.log('\nDemo output file: ' + demoOutputPath);
    console.log('\n✓ Demo completed successfully!');
    console.log('\n' + '═'.repeat(50));

  } catch (error) {
    console.error('\n✗ Error during demo:', error.message);
    process.exit(1);
  }
}

function formatTime(timeStr) {
  const [hours, minutes] = timeStr.split(':');
  let h = parseInt(hours);
  const m = parseInt(minutes);
  const period = h >= 12 ? 'PM' : 'AM';
  if (h > 12) h -= 12;
  if (h === 0) h = 12;
  return m === 0 ? h + ' ' + period : h + ':' + String(m).padStart(2, '0') + ' ' + period;
}

// Run demo
runDemo();
