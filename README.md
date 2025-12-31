# CalendarManager

A Node.js web application for managing family/group activities with multi-user support, Excel sync, and color-coded calendar visualization.

## Features

✅ **Excel-Centric Design** - All data stored in Excel; no hidden database  
✅ **Multi-User Events** - Create events for multiple users with color coding  
✅ **Monthly Recurring Events** - Support for events that repeat monthly  
✅ **Bidirectional Sync** - Parse Excel input, export updated calendars  
✅ **Automatic Backups** - File backups on save with smart naming  
✅ **RESTful API** - Express.js backend with full CRUD operations  
✅ **Vue.js Frontend** - Interactive calendar grid with event management  
✅ **Time Format Support** - 12-hour display (2 PM, 2:30 PM) with smart omission (2 PM vs 2:30 PM)  

## Architecture

```
CalendarManager/
├── backend/                  # Express.js server
│   ├── models/
│   │   └── event.js         # Event data model & CRUD
│   ├── routes/
│   │   └── api.js           # REST API endpoints
│   ├── utils/
│   │   ├── excelParser.js   # Parse Excel → JSON
│   │   └── excelGenerator.js # JSON → Excel with formatting
│   ├── server.js            # Express app
│   ├── package.json
│   ├── run-tests.js         # Test suite (19/19 passing)
│   └── demo.js              # Live demo workflow
├── frontend/
│   └── index.html           # Vue.js UI (ready to run)
└── sample-data/
    └── February2025.xlsx    # Sample calendar for testing
```

## Quick Start

### Backend Setup

```bash
cd backend
npm install
node server.js
```

Server runs on `http://localhost:3000`

### Frontend

Open `frontend/index.html` in a browser (includes Vue.js CDN, no build needed)

## Testing

### Run Full Test Suite (19 tests)
```bash
cd backend
node run-tests.js
```

Tests cover:
- Event CRUD operations
- Excel parsing & generation
- Event filtering (by month, user, date)
- Multi-user event handling
- Recurring events
- File backup logic
- Time format conversions

### Run Live Demo
```bash
cd backend
node demo.js
```

Shows complete workflow: Load Excel → Add events → Filter → Save with backup

## API Endpoints

### Initialization
- `POST /api/init` - Initialize with Excel file path

### Events
- `GET /api/events` - Get all events
- `GET /api/events/month/:yearMonth` - Get events by month
- `GET /api/events/user/:userName` - Get events by user
- `GET /api/events/month/:yearMonth/user/:userName` - Filter by month & user
- `GET /api/events/date/:date` - Get events on specific date
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update single event
- `PUT /api/events/:id/recurring` - Update all instances
- `DELETE /api/events/:id` - Delete single event
- `DELETE /api/events/:id/recurring` - Delete all instances

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Add user with display color
- `PUT /api/users/:name` - Update user
- `DELETE /api/users/:name` - Delete user

### File Operations
- `POST /api/save` - Export to Excel with automatic backup
- `POST /api/reload` - Re-parse Excel file
- `POST /api/calendar/create` - Generate blank calendar for a given year

## Event Data Model

```javascript
{
  id: string,              // UUID
  title: string,           // Event name
  startTime: "HH:MM",      // 24-hour format
  endTime: "HH:MM",        // 24-hour format
  date: "YYYY-MM-DD",      // ISO date
  users: string[],         // User names involved
  recurring: boolean,      // Is repeating?
  recurrencePattern: {
    frequency: "monthly"   // Only monthly supported
  }
}
```

## Excel Format

**Row 1:** Month/Year header (merged cells, centered)  
**Row 2:** User names with display color fills (A-J columns)  
**Row 3:** Day headers (SUNDAY-SATURDAY)  
**Row 4+:** Date numbers and events

Events display as: `"User - Title @ 2 PM - 3 PM"` (minutes omitted if :00)

### Time Format Rules
- Internal storage: 24-hour (`14:00`, `14:30`)
- Excel display: 12-hour with smart formatting:
  - `2 PM` (when minutes are :00)
  - `2:30 PM` (when minutes are present)

## Features Implemented

### Calendar Generation
- ✅ Generate blank calendars for any year
- ✅ 12 monthly sheets (January - December)
- ✅ Skeleton structure with dates and empty event rows
- ✅ Configurable default users with display colors
- ✅ Proper day-of-week alignment
- ✅ Automatic backup naming

### Core Functionality
- ✅ Parse Excel files with month sheets and user headers
- ✅ Skip non-calendar sheets (e.g., "Daily Plan")
- ✅ Extract events with proper time conversion
- ✅ Store events in memory with multi-user support
- ✅ Add/edit/delete single events or recurring instances
- ✅ Filter events by month, user, or date
- ✅ Regenerate Excel with formatting, colors, merged cells
- ✅ Automatic file backups on save

### Frontend
- ✅ Monthly calendar grid view
- ✅ Color-coded events by user
- ✅ Event creation/edit form with multi-user selection
- ✅ User management with custom display colors
- ✅ Month and user filtering
- ✅ Save/reload buttons
- ✅ Responsive design

## Development Notes

### Key Design Decisions
1. **Excel is source of truth** - No hidden database; all data in Excel file
2. **Temporary JSON only** - In-memory processing for session only
3. **Monthly recurrence only** - Weekly/daily patterns out of scope
4. **Local deployment** - No cloud sync or multi-user conflict resolution
5. **No blank rows** - Parser ignores empty cells between dates

### Files Worth Reviewing
- `backend/utils/excelParser.js` - Time conversion logic (12h ↔ 24h)
- `backend/utils/excelGenerator.js` - Calendar grid generation with formatting
- `backend/models/event.js` - Event filtering and CRUD patterns
- `frontend/index.html` - Vue.js color-coded rendering

## Testing Status

✅ **19/19 Tests Passing**

- ✅ CRUD operations
- ✅ Excel I/O and format validation
- ✅ Event filtering by month/user/date
- ✅ Multi-user event creation and retrieval
- ✅ Recurring event handling
- ✅ Time format conversions (12h → 24h → display)
- ✅ File backup logic (no duplicate backups)
- ✅ Generated Excel file validation

## Future Enhancements

- [ ] Weekly/daily recurring patterns
- [ ] Event categories/tags
- [ ] Conflict detection for multi-user edits
- [ ] Event descriptions/notes
- [ ] Recurring event exceptions (skip specific dates)
- [ ] Email notifications
- [ ] Mobile-responsive improvements
- [ ] Dark mode UI
