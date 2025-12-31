# CalendarManager AI Coding Instructions

## Project Overview
CalendarManager is a Node.js web application for managing family/group activities with multi-user support. Users can CRUD events via web UI or Excel, with bi-directional sync between the app and Excel files. Each user has a distinct display color for calendar visualization.

## Architecture

### Core Components
- **Backend**: Node.js with Express.js - handles REST APIs for event CRUD, Excel I/O, and multi-user event coordination
- **Frontend**: Vue.js - monthly calendar grid view with color-coded events by user. Vue chosen for cleaner template/script/style separation and lower complexity than React
- **Data Format**: Excel (.xlsx) as persistent storage with structure: month sheets → user headers (colored cells) → weekday/date grid → events per date
- **Excel Library**: `exceljs` (required, not `xlsx`) - needed for cell color fills (user display colors), merged cells (month header), and precise formatting

### Data Flow
1. **On startup**: Parse Excel file (exceljs) → convert to in-memory JSON (temporary) → render UI
2. **User adds/edits/deletes event**: 
   - Update in-memory JSON store
   - If single user event: add one calendar entry
   - If multi-user event: add separate colored entries for each user (same event data)
3. **On save**: 
   - Backup original Excel file: rename to `{original_name}_backup.xlsx` (skip if already ends with `_backup`)
   - Serialize in-memory JSON → regenerate entire Excel file with exceljs
4. **Excel as source of truth**: No hidden database or persistent store other than Excel file. All app state is derived from Excel on startup

### Key Architectural Decisions
- **Excel as source of truth**: No hidden database - all data lives in Excel file. App reads on startup, regenerates on save
- **Color-coded UI**: User display colors (extracted from Excel row 2) distinguish multi-user events in calendar cells
- **Event multiplication**: Multi-user events appear once per involved user, each in that user's color
- **Local-only deployment**: Single machine, LAN-only; no server persistence needed
- **Ignore non-monthly sheets**: Parser detects and skips any sheets that don't represent calendar months (e.g., "Daily Plan" sheets)
- **Temporary JSON only**: In-memory JSON used only for processing during session; source of truth is always the Excel file

## Critical Workflows

### Excel Format Structure (Reference: See February 2025 calendar in project docs)
```
Row 1: Month/Year header (merged cells, centered)
Row 2: User names with display color fills (one per column A-J)
Row 3: Day names (Sunday-Saturday, cols A-G for week grids)
Row 4+: Date numbers in first cell of each week section, followed by:
        - Empty cell (top padding)
        - Event cells (sorted by start time, then user name)
        - Empty cell (bottom padding)
```

### Event Sorting Rules
Within a date's cells, sort events:
1. Primary: By start time (ascending, e.g., 2:00 PM before 6:00 PM)
2. Secondary: By user name (A-Z)

Example: "Anne - Tennis @ 2 PM - 3 PM" appears before "Serena - Soccer @ 2 PM - 3 PM" if same time slot (minute omitted if :00)

### Build & Development
- **Backend startup**: `npm run dev` or `npm start` (configure in package.json)
- **Frontend build**: Vue.js build (e.g., `npm run build` with Vite or Vue CLI)
- **Excel parsing**: Use `exceljs` npm package; validate sheet structure before processing (month format, user colors, date grid)
- **Excel generation**: Use `exceljs` to write formatted sheets with merged cells and color fills
- **Testing**: Include unit tests for Excel parsing/generation logic (most error-prone integration point)

## Development Patterns

### Event Data Model
```javascript
// Core event structure
{
  id: string,           // Unique identifier
  title: string,        // Event name
  startTime: string,    // HH:MM 24-hour format (e.g., "14:00")
  endTime: string,      // HH:MM 24-hour format (e.g., "15:00")
  date: string,         // YYYY-MM-DD
  users: string[],      // Array of user names involved
  recurring: boolean,   // Is this a repeating event?
  recurrencePattern: {
    frequency: "monthly" // Only monthly patterns supported
  }
}
```

### Event Display Format in Excel
Events shown as text: "User - Title @ HH:MM AM/PM - HH:MM AM/PM"
- Example: "Anne - Tennis @ 2 PM - 3 PM" (minute omitted if :00)
- Example: "Serena - Soccer @ 2:30 PM - 5 PM"

Convert internal 24-hour format to 12-hour AM/PM for display only

### Multi-User Event Handling
When event involves users A, B, C: create 3 calendar entries with same event data but filtered to each user's view. Filter logic: `event.users.includes(currentUser)` and render with that user's display color.

### Color Assignment Pattern
Store user display colors centrally (e.g., config/users.json or database):
```javascript
{
  name: "Anne",
  displayColor: "#FF69B4" // Pink
}
```
Use this color value to fill Excel cells and style UI calendar events.

## Integration Points
- **Excel library (exceljs)**: Handle .xlsx format; validate sheet name (month), user row colors, date grid structure before parsing
- **User management**: Extract users from Excel row 2 (colored cells). Support creating/editing users with custom display colors
- **Single-occurrence vs. recurring**: Support modifying single event or all instances in monthly recurring pattern
- **Date filtering**: Month view reads date range from sheet name; user filter checks `event.users` array
- **Sheet detection**: Only parse sheets matching month patterns (Jan, Feb, ..., December, YYYY); skip custom sheets (Daily Plan, etc.)

## Important Constraints
- **Excel is source of truth**: App must always read from Excel on startup. No persistent database or hidden state
- **Single save point**: On user save, regenerate entire Excel file from in-memory JSON (overwrite, don't merge)
- **Monthly recurrence only**: Support only monthly repeating patterns; weekly/daily/custom are out of scope
- **Sheet format validation**: Before parsing, verify sheet name matches month pattern and required rows (user headers, day names) exist
- **Local deployment**: Single machine or LAN only; no cloud sync or multi-user conflict resolution needed
- **Ignore non-month sheets**: Parser skips sheets that don't represent calendar months

## Reference Files (Create as Needed)
- `backend/models/event.js` - Event data model and CRUD logic
- `backend/utils/excelParser.js` - Parse Excel → JSON with validation
- `backend/utils/excelGenerator.js` - Serialize events → Excel with formatting
- `frontend/components/Calendar.vue` (or .jsx) - Monthly grid view with color coding
- `frontend/components/EventForm.vue` (or .jsx) - Multi-user event creation/edit
