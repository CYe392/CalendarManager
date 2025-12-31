const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files (frontend)
app.use(express.static(path.join(__dirname, '../frontend')));

// File upload endpoint (before other API routes)
app.post('/api/init', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Import required modules
    const fs = require('fs');
    const ExcelParser = require('./utils/excelParser');
    const EventStore = require('./models/event');

    // Save uploaded file to temp location
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const fileName = req.file.originalname;
    const tempFilePath = path.join(tempDir, fileName);
    
    // Write file buffer to disk
    fs.writeFileSync(tempFilePath, req.file.buffer);
    
    // Parse the file
    const { users, events, availableMonths } = await ExcelParser.parseExcel(tempFilePath);
    EventStore.loadEvents(events);

    // Store file path globally for reload
    global.excelFilePath = tempFilePath;
    global.currentUsers = users;

    res.json({ success: true, users, eventCount: events.length, fileName, availableMonths });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`CalendarManager server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
