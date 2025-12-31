const express = require('express');
const router = express.Router();
const EventStore = require('../models/event');
const ExcelParser = require('../utils/excelParser');
const ExcelGenerator = require('../utils/excelGenerator');
const { generateYearCalendar } = require('../utils/calendarGenerator');
const path = require('path');
const fs = require('fs');

// GET all events
router.get('/events', (req, res) => {
  const events = EventStore.getAllEvents();
  res.json(events);
});

// GET events by month (YYYY-MM)
router.get('/events/month/:yearMonth', (req, res) => {
  const events = EventStore.getEventsByMonth(req.params.yearMonth);
  res.json(events);
});

// GET events by user
router.get('/events/user/:userName', (req, res) => {
  const events = EventStore.getEventsByUser(req.params.userName);
  res.json(events);
});

// GET events by month and user
router.get('/events/month/:yearMonth/user/:userName', (req, res) => {
  const events = EventStore.getEventsByMonthAndUser(req.params.yearMonth, req.params.userName);
  res.json(events);
});

// GET events by date
router.get('/events/date/:date', (req, res) => {
  const events = EventStore.getEventsByDate(req.params.date);
  res.json(events);
});

// POST new event
router.post('/events', (req, res) => {
  try {
    const event = EventStore.addEvent(req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update event
router.put('/events/:id', (req, res) => {
  try {
    const event = EventStore.updateEvent(req.params.id, req.body);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update recurring event (all instances)
router.put('/events/:id/recurring', (req, res) => {
  try {
    const success = EventStore.updateRecurringEvent(req.params.id, req.body);
    if (!success) {
      return res.status(404).json({ error: 'Recurring event not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE event
router.delete('/events/:id', (req, res) => {
  try {
    const success = EventStore.deleteEvent(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE recurring event (all instances)
router.delete('/events/:id/recurring', (req, res) => {
  try {
    const success = EventStore.deleteRecurringEvent(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Recurring event not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET all users
router.get('/users', (req, res) => {
  res.json(currentUsers);
});

// POST new user
router.post('/users', (req, res) => {
  try {
    const user = {
      name: req.body.name,
      displayColor: req.body.displayColor || '#FFFFFF'
    };

    // Check if user already exists
    if (currentUsers.find(u => u.name === user.name)) {
      return res.status(400).json({ error: 'User already exists' });
    }

    currentUsers.push(user);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update user
router.put('/users/:name', (req, res) => {
  try {
    const userIndex = currentUsers.findIndex(u => u.name === req.params.name);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    currentUsers[userIndex] = {
      name: req.body.name || currentUsers[userIndex].name,
      displayColor: req.body.displayColor || currentUsers[userIndex].displayColor
    };

    res.json(currentUsers[userIndex]);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE user
router.delete('/users/:name', (req, res) => {
  try {
    const userIndex = currentUsers.findIndex(u => u.name === req.params.name);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    currentUsers.splice(userIndex, 1);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST save (generate Excel)
router.post('/save', async (req, res) => {
  try {
    if (!excelFilePath) {
      return res.status(400).json({ error: 'No file path set' });
    }

    const events = EventStore.getAllEvents();
    await ExcelGenerator.generateExcel(events, currentUsers, excelFilePath);
    res.json({ success: true, message: `Excel file saved to ${excelFilePath}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST reload (re-parse Excel)
router.post('/reload', async (req, res) => {
  try {
    const excelFilePath = global.excelFilePath;
    if (!excelFilePath) {
      return res.status(400).json({ error: 'No file path set' });
    }

    const { users, events } = await ExcelParser.parseExcel(excelFilePath);
    global.currentUsers = users;
    EventStore.loadEvents(events);

    res.json({ success: true, users, eventCount: events.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create blank calendar for a given year
router.post('/calendar/create', async (req, res) => {
  try {
    const { year, fileName, baseDir } = req.body;

    // Validate year
    if (!year || year < 1900 || year > 2100) {
      return res.status(400).json({ error: 'Invalid year. Provide a year between 1900 and 2100.' });
    }

    // Default file path
    const outputDir = baseDir || path.join(__dirname, '../../sample-data');
    const outputFileName = fileName || `Calendar_${year}.xlsx`;
    const outputPath = path.join(outputDir, outputFileName);

    // Create directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Use current users if available, otherwise use default set
    const usersForCalendar = (global.currentUsers && global.currentUsers.length > 0) ? global.currentUsers : getDefaultUsers();

    // Generate calendar
    await generateYearCalendar(year, outputPath, usersForCalendar);

    res.json({
      success: true,
      message: `Calendar for ${year} created successfully`,
      filePath: outputPath,
      year: year,
      users: usersForCalendar.map(u => ({ name: u.name, displayColor: u.displayColor }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to get default users
function getDefaultUsers() {
  return [
    { name: 'John Doe', displayColor: '#4169E1' }
  ];
}

module.exports = router;
