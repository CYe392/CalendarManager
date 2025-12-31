# CalendarManager - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Start the Server
```bash
cd backend
npm install  # Only needed first time
node server.js
```

You should see:
```
CalendarManager server running on http://localhost:3000
API available at http://localhost:3000/api
```

### Step 2: Open the Frontend
Open your browser and go to:
```
http://localhost:3000
```

You'll see the interactive calendar with sample data.

### Step 3: Create a New Calendar (Optional)
```bash
curl -X POST http://localhost:3000/api/calendar/create \
  -H "Content-Type: application/json" \
  -d '{"year": 2026}'
```

This generates a blank calendar for 2026 with 12 monthly sheets.

---

## 📋 What Can You Do?

### Via Web UI (http://localhost:3000)
- ✅ View calendar by month
- ✅ Create new events
- ✅ Edit existing events
- ✅ Delete events
- ✅ Filter by user or month
- ✅ Save changes to Excel
- ✅ Reload from Excel file

### Via REST API

**Create Event:**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tennis",
    "startTime": "14:00",
    "endTime": "15:00",
    "date": "2025-02-01",
    "users": ["Anne", "Serena"]
  }'
```

**Get All Events:**
```bash
curl http://localhost:3000/api/events
```

**Filter by User:**
```bash
curl http://localhost:3000/api/events/user/Anne
```

**Save to Excel:**
```bash
curl -X POST http://localhost:3000/api/save
```

**Generate Blank Calendar:**
```bash
curl -X POST http://localhost:3000/api/calendar/create \
  -H "Content-Type: application/json" \
  -d '{"year": 2026}'
```

---

## 📁 Project Structure

```
CalendarManager/
├── backend/              # Node.js Express server
│   ├── server.js        # Start here (node server.js)
│   ├── routes/api.js    # REST API endpoints
│   ├── models/event.js  # Event CRUD logic
│   ├── utils/
│   │   ├── excelParser.js       # Parse Excel files
│   │   ├── excelGenerator.js    # Generate Excel files
│   │   └── calendarGenerator.js # Create blank calendars
│   └── package.json
│
├── frontend/            # Web UI
│   └── index.html      # Vue.js calendar app
│
├── sample-data/         # Example files
│   ├── February2025.xlsx        # Sample data
│   ├── Calendar_2025.xlsx       # Generated calendar
│   └── Calendar_2026.xlsx       # Generated calendar
│
└── Documentation
    ├── README.md                        # Main docs
    ├── CALENDAR_GENERATION_GUIDE.md    # Calendar feature
    ├── CALENDAR_GENERATION_SUMMARY.md  # Implementation details
    ├── IMPLEMENTATION_REPORT.md        # Project report
    └── PROJECT_SUMMARY.md              # Complete overview
```

---

## 🧪 Run Tests

```bash
cd backend

# Test calendar generation
node test-calendar-generation.js

# Test API endpoints (requires server running)
node test-calendar-api.js

# Run full test suite
node run-tests.js
```

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| **README.md** | Project overview and features |
| **CALENDAR_GENERATION_GUIDE.md** | How to generate blank calendars |
| **IMPLEMENTATION_REPORT.md** | Complete project details |
| **PROJECT_SUMMARY.md** | Technical summary |
| **CALENDAR_GENERATION_SUMMARY.md** | Calendar feature details |

---

## 🎨 Sample Users & Colors

The app comes with 6 sample users:

| User | Color | Hex |
|------|-------|-----|
| Anne | 🩷 Pink | #FF69B4 |
| Serena | 💜 Magenta | #FF1493 |
| Chenlin | 🩵 Cyan | #00CED1 |
| Xin | 💛 Yellow | #FFFD00 |
| Dad | 🩶 Sky Blue | #87CEEB |
| Mom | 💚 Light Green | #98FB98 |

---

## ⚙️ Key Features

✅ **Excel Integration**
- Load events from Excel files
- Save changes back to Excel
- Automatic backups

✅ **Multi-User Support**
- Create events for multiple users
- Color-coded display
- User filtering

✅ **Calendar Generation**
- Generate blank calendars for any year
- 12 monthly sheets
- Skeleton structure ready for events

✅ **Time Management**
- 24-hour storage (14:00)
- 12-hour display (2 PM)
- Smart minute formatting

✅ **Recurring Events**
- Monthly repeating patterns
- Update all instances or single event

✅ **REST API**
- 20+ endpoints
- Full CRUD operations
- Event filtering

---

## 🔗 Common URLs

| URL | Purpose |
|-----|---------|
| `http://localhost:3000` | Web UI calendar |
| `http://localhost:3000/api/events` | Get all events |
| `http://localhost:3000/api/users` | Get all users |
| `http://localhost:3000/health` | Server health check |

---

## 💾 Sample Data

The project includes:

1. **February2025.xlsx** - Pre-populated calendar
   - 6 users with events
   - Multiple event types
   - Ready to load into CalendarManager

2. **Calendar_2025.xlsx** - Blank calendar
   - 12 months
   - All dates included
   - Ready for manual event entry

3. **Calendar_2026.xlsx** - Blank calendar for 2026

---

## 🆘 Troubleshooting

**Q: Server won't start**
```
A: Make sure Node.js is installed and run:
   cd backend
   npm install
   node server.js
```

**Q: Frontend not loading**
```
A: Browser should go to http://localhost:3000 (not /frontend/index.html)
   Make sure server.js is running
```

**Q: Excel file not found**
```
A: Check the file path in the "Initialize" form
   Default: sample-data/February2025.xlsx
```

**Q: Events not parsing correctly**
```
A: Event format should be: "User - Title @ Time - Time"
   Example: "Anne - Tennis @ 2 PM - 3 PM"
```

---

## 📞 Common Commands

```bash
# Start server
cd backend && node server.js

# Generate 2027 calendar
curl -X POST http://localhost:3000/api/calendar/create \
  -H "Content-Type: application/json" \
  -d '{"year": 2027}'

# Get events for Anne
curl http://localhost:3000/api/events/user/Anne

# Save current state to Excel
curl -X POST http://localhost:3000/api/save

# Load Excel file
curl -X POST http://localhost:3000/api/init \
  -H "Content-Type: application/json" \
  -d '{"filePath": "sample-data/February2025.xlsx"}'
```

---

## 🎯 Next Steps

1. ✅ Start the server (`node server.js`)
2. ✅ Open the web UI (`http://localhost:3000`)
3. ✅ Add some events
4. ✅ Save to Excel (`POST /api/save`)
5. ✅ Try generating new calendars (`POST /api/calendar/create`)

---

## 📚 Learn More

- Full API documentation: See `README.md`
- Calendar generation: See `CALENDAR_GENERATION_GUIDE.md`
- Project details: See `IMPLEMENTATION_REPORT.md`
- Technical specs: See `PROJECT_SUMMARY.md`

---

**Happy calendaring! 📅**
