# CalendarManager - Updated UI Quick Reference

## What Changed?

### 1. **Color Picker for Users** ✅
- Click the colored square next to any user's name
- HTML5 color picker opens (like Excel color picker)
- Change color instantly
- Color updates everywhere in calendar

### 2. **Month Dropdown is Smart** ✅
- Shows ALL months from your Excel file
- No longer hardcoded to just "February 2025"
- Automatically populated when you initialize
- If you load a 2026 calendar, you'll see all 12 months of 2026

### 3. **Navigate with Arrow Buttons** ✅
- **Left Arrow (←):** Go to previous month
- **Right Arrow (→):** Go to next month
- Arrows automatically disable when you reach first/last month
- Perfect for browsing through the year

### 4. **Calendar Shows Your Data** ✅
- Load ANY Excel calendar file
- All events display immediately
- Colors match user settings
- Events sorted by time and user name

### 5. **Save Changes Back to Excel** ✅
- Click **"💾 Save to Excel"** button
- All changes written to your Excel file
- Automatic backup created: `filename_backup.xlsx`
- File persists for next session

### 6. **New Layout** ✅
**Before:** Everything stacked vertically  
**After:** Professional 2-column layout
- **Left:** Calendar (main focus)
- **Right:** Forms & Controls (sidebar)
- Mobile-friendly (stacks on small screens)

---

## How to Use

### Initialize Calendar

```
1. Click "Select Excel File"
2. Choose your .xlsx file
3. Click "Initialize"
4. Done! Calendar loads with all your data
```

### Change a User's Color

```
1. Scroll down to "Users" section (right panel)
2. Find the user
3. Click the colored square
4. Pick a new color
5. See it change in the calendar instantly
```

### Browse Months

**Option A - Arrow Buttons:**
```
Click the ← or → buttons next to the month name
```

**Option B - Month Filter Dropdown:**
```
Use the filter dropdown (also auto-populated)
```

### Add a New Event

```
1. Fill in the form on the right:
   - Title: "Tennis"
   - Date: Pick from calendar
   - Start Time: 2:00 PM
   - End Time: 3:00 PM
   - Involved Users: Click "Anne", "Serena"
   - Recurring: Check if monthly
2. Click "Add"
3. Event appears in calendar!
```

### Update an Existing Event

```
1. Click on event in calendar (select it)
2. Form fills with event details
3. Change what you need
4. Click "Update"
```

### Delete an Event

```
1. Select the event
2. Click "Delete" button in form
3. Confirm
4. Event removed from calendar
```

### Add a New User

```
1. In Users section:
   - Type user name
   - Click color square to pick color
   - Click "Add User"
2. User available for events immediately
```

### Save Your Work

```
1. After making changes, click "💾 Save to Excel"
2. All changes written to Excel file
3. See success message
4. Your Excel file is updated!
```

### Reload from Excel

```
1. If you edited Excel outside the app:
   - Click "🔄 Reload from Excel"
2. Calendar refreshes with latest file data
3. All changes in Excel appear in app
```

---

## Key Features at a Glance

| Feature | Location | Action |
|---------|----------|--------|
| Color Picker | Users section | Click colored square |
| Month Navigation | Calendar header | Click ← or → |
| Month Filter | Calendar header | Select from dropdown |
| Add Event | Right panel form | Fill form + Click Add |
| Edit Event | Right panel form | Select event + Modify |
| Manage Users | Right panel | Add/Delete/Change colors |
| Save to Excel | Bottom left | Click Save button |
| Reload from Excel | Bottom left | Click Reload button |

---

## Layout Overview

```
┌─────────────────────────────────────────────────┐
│ Header: CalendarManager                         │
└─────────────────────────────────────────────────┘

┌─────────────────────┬────────────────────────┐
│                     │                        │
│   LEFT PANEL        │   RIGHT PANEL          │
│   ┌───────────┐     │   ┌──────────────┐    │
│   │ ← Feb →   │     │   │ Add Event    │    │
│   │ [Filter]  │     │   │ Form         │    │
│   └───────────┘     │   └──────────────┘    │
│                     │                        │
│   ┌───────────┐     │   ┌──────────────┐    │
│   │ Calendar  │     │   │ Users        │    │
│   │ Grid      │     │   │ Management   │    │
│   │ (Events)  │     │   │ (Colors)     │    │
│   │           │     │   └──────────────┘    │
│   │           │     │                        │
│   │           │     │   ┌──────────────┐    │
│   │           │     │   │ Location &   │    │
│   └───────────┘     │   │ Notes        │    │
│                     │   └──────────────┘    │
│   ┌───────────┐     │                        │
│   │ Save/Reload     │                        │
│   └───────────┘     │                        │
│                     │                        │
└─────────────────────┴────────────────────────┘
```

---

## Color Coding

- **Events display with user's color**
- Colored left border on each event
- Light background for readability
- Colors automatically sync across all uses of that user

---

## Tips & Tricks

✨ **Pro Tips:**

1. **Multi-user events:** Select multiple users when adding event
2. **Recurring events:** Check "Recurring (Monthly)" for monthly patterns
3. **Month navigation:** Use arrows to quickly browse through year
4. **Color picking:** Choose colors that are easy to distinguish
5. **Save often:** Use "Save to Excel" regularly
6. **Backup:** Automatic backups created each save

---

## Troubleshooting

**Q: Month dropdown is empty**
- A: Make sure Excel file loads properly. Check file format.

**Q: Colors not showing on events**
- A: Check user is added and has color assigned

**Q: Can't see all months**
- A: Month filter shows all months from loaded Excel file only

**Q: Save button not working**
- A: Make sure backend server is running: `node server.js`

**Q: Can't reload from Excel**
- A: Check file path and permissions

---

## Keyboard Shortcuts

(Can be added in future versions)

| Shortcut | Action |
|----------|--------|
| `Esc` | Clear form |
| `Ctrl+S` | Save to Excel |
| `Ctrl+R` | Reload |

(Currently use mouse clicks)

---

## Files You'll Use

- **Excel Files:** `sample-data/*.xlsx`
- **Frontend:** `frontend/index.html` (just open in browser)
- **Backend:** `backend/server.js` (run in terminal)

---

## Getting Started

1. **Start server:**
   ```bash
   cd backend
   npm install  # First time only
   node server.js
   ```

2. **Open in browser:**
   ```
   http://localhost:3000
   ```

3. **Initialize:**
   - Select Excel file
   - Click Initialize
   - Start using!

---

## What's New in This Version

✅ **Complete Redesign**
- Professional 2-column layout
- Better visual hierarchy
- Improved usability

✅ **Smart Features**
- Color picker for users
- Adaptive month list
- Arrow navigation
- Layout matches design

✅ **Better Data Handling**
- Loads all data from Excel
- Saves all changes
- Reloads from file
- Automatic backups

---

## Questions?

- Check backend console for errors
- Verify Excel file format
- Ensure server is running
- Try reloading page

---

**Version:** Updated UI with all 6 features  
**Last Updated:** December 2025  
**Status:** Production Ready ✅
