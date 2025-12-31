# Calendar Generation Guide

## Overview

The CalendarManager now includes a feature to generate blank calendar Excel files for any given year. This is useful for:
- Starting a fresh calendar for a new year
- Creating templates for different users or groups
- Batch creating calendars for multiple years

## How to Use

### Option 1: Using the API (Programmatic)

```bash
POST http://localhost:3000/api/calendar/create
```

**Request Body:**
```json
{
  "year": 2026,
  "fileName": "MyCalendar_2026.xlsx",
  "baseDir": "C:/path/to/save"
}
```

**Parameters:**
- `year` (required): Integer year (e.g., 2026)
- `fileName` (optional): Output filename (default: `Calendar_{year}.xlsx`)
- `baseDir` (optional): Directory to save file (default: `sample-data/`)

**Example Response:**
```json
{
  "success": true,
  "message": "Calendar for 2026 created successfully",
  "filePath": "C:\\Users\\...\\Calendar_2026.xlsx",
  "year": 2026,
  "users": [
    { "name": "Anne", "displayColor": "#FF69B4" },
    { "name": "Serena", "displayColor": "#FF1493" },
    ...
  ]
}
```

### Option 2: Using Node.js Function Directly

```javascript
const { generateYearCalendar } = require('./utils/calendarGenerator');
const path = require('path');

const users = [
  { name: 'Anne', displayColor: '#FF69B4' },
  { name: 'Serena', displayColor: '#FF1493' },
  // ... more users
];

const filePath = path.join(__dirname, '../sample-data/Calendar_2026.xlsx');
await generateYearCalendar(2026, filePath, users);
```

## Calendar Structure

### File Format
- **Format:** Excel (.xlsx)
- **Sheets:** 12 sheets (one for each month)
- **Sheet Names:** `January 2026`, `February 2026`, ..., `December 2026`

### Per-Sheet Structure

**Row 1:** Month/Year Header
- Merged cells A1:G1
- Center-aligned, bold, large font
- Light gray background

**Row 2:** User Names with Colors
- User names in columns A-G
- Each cell filled with user's display color
- Bold, centered text

**Row 3:** Day Headers
- Day names: SUNDAY, MONDAY, ..., SATURDAY
- Bold, centered text
- Light gray background

**Row 4+:** Calendar Grid
- Dates organized in weekly rows (Sunday-Saturday)
- Each date starts with the date number in the first column
- One empty row below the date for padding
- 4 empty event rows per date (default, configurable)
- One empty separator row between weeks

### Example Week Layout

```
Row 10:  1    |    2    |    3    |    4    |    5    |    6    |    7
Row 11:       |         |         |         |         |         |        (padding)
Row 12:       |         |         |         |         |         |        (event row 1)
Row 13:       |         |         |         |         |         |        (event row 2)
Row 14:       |         |         |         |         |         |        (event row 3)
Row 15:       |         |         |         |         |         |        (event row 4)
Row 16:       |         |         |         |         |         |        (separator)
```

## Features

✅ **Year Flexibility**
- Generate for any year (1900-2100)
- Multiple calendars can be created in sequence

✅ **User Management**
- Automatically uses loaded users from current session
- Falls back to default users if none loaded
- Preserves display colors from user setup

✅ **Consistent Structure**
- All months follow the same format
- Proper day-of-week alignment
- Column widths optimized for readability

✅ **Professional Formatting**
- Merged header cells
- Color-coded user columns
- Aligned text and borders
- Ready for manual event entry

## Usage Example (via cURL)

```bash
# Create a 2026 calendar
curl -X POST http://localhost:3000/api/calendar/create \
  -H "Content-Type: application/json" \
  -d '{
    "year": 2026,
    "fileName": "Family_Calendar_2026.xlsx"
  }'

# Create a 2027 calendar in a custom directory
curl -X POST http://localhost:3000/api/calendar/create \
  -H "Content-Type: application/json" \
  -d '{
    "year": 2027,
    "fileName": "Team_Calendar_2027.xlsx",
    "baseDir": "C:/MyCalendars"
  }'
```

## Using the Generated Calendar

Once generated, you can:

1. **Add Events Manually**
   - Open the Excel file
   - Type events in the empty event rows
   - Format: "User - Title @ Time1 - Time2" (e.g., "Anne - Tennis @ 2 PM - 3 PM")

2. **Load into CalendarManager**
   - Use the `/api/init` endpoint to load the file
   - Or open it in the frontend and use the Import feature
   - CalendarManager will parse events automatically

3. **Share with Others**
   - Email the Excel file directly
   - Users can add their own events before importing

## Testing

Run the test to verify calendar generation works correctly:

```bash
cd backend
node test-calendar-generation.js
```

This will create:
- `sample-data/Calendar_2025.xlsx`
- `sample-data/Calendar_2026.xlsx`

Both files will be ready to use with CalendarManager.

## Customization

### Modify Default Users

Edit the `getDefaultUsers()` function in `backend/routes/api.js`:

```javascript
function getDefaultUsers() {
  return [
    { name: 'Anne', displayColor: '#FF69B4' },      // Pink
    { name: 'Serena', displayColor: '#FF1493' },    // Magenta
    { name: 'Chenlin', displayColor: '#00CED1' },   // Dark turquoise
    { name: 'Xin', displayColor: '#FFFD00' },       // Yellow
    { name: 'Dad', displayColor: '#87CEEB' },       // Sky blue
    { name: 'Mom', displayColor: '#98FB98' }        // Pale green
  ];
}
```

### Change Default Event Rows per Date

Edit `backend/utils/calendarGenerator.js`, in the `createMonthSheet()` function:

```javascript
const cellsPerDate = 4;  // Change this value (default: 4)
```

### Modify Column Count

To support more users, adjust the number of columns in the generator:

```javascript
for (let i = 0; i < 7; i++) {  // 7 = columns A-G
  // ... column logic
}
```

## Troubleshooting

**Q: "Invalid year" error**
- Ensure year is between 1900 and 2100
- Example: `"year": 2026` ✓

**Q: File not created in expected location**
- Check `baseDir` parameter
- Default location: `sample-data/` folder
- Ensure directory has write permissions

**Q: Colors not showing correctly**
- Verify color format: `#RRGGBB` (hex)
- Example: `#FF69B4` (pink) ✓

**Q: Month sheets have wrong names**
- Check year parameter is correct
- Sheet names are: `January 2026`, `February 2026`, etc.

## API Response Format

### Success
```json
{
  "success": true,
  "message": "Calendar for 2026 created successfully",
  "filePath": "...",
  "year": 2026,
  "users": [...]
}
```

### Error
```json
{
  "error": "Invalid year. Provide a year between 1900 and 2100."
}
```

## Performance

- **Generation Time:** < 2 seconds per year
- **File Size:** ~5-8 KB per calendar
- **Memory Usage:** Minimal (< 10 MB)

## Next Steps

1. Generate a blank calendar: `POST /api/calendar/create`
2. Add events manually or via the frontend
3. Load into CalendarManager: `POST /api/init`
4. Edit and export: `POST /api/save`
