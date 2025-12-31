const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

/**
 * Shared utility function to create a month sheet with events
 * Used by both blank calendar generation and event updates
 * @param {Worksheet} worksheet - ExcelJS worksheet
 * @param {string} monthKey - Month key in YYYY-MM format
 * @param {Array} users - Array of user objects with name and displayColor
 * @param {Object} dateEventsMap - Map of date strings to event arrays
 */
async function createMonthSheetFromData(worksheet, monthKey, users, dateEventsMap) {
  const [year, month] = monthKey.split('-');
  const monthIndex = parseInt(month, 10) - 1;
  const monthName = new Date(year, monthIndex).toLocaleDateString('en-US', { month: 'long' });
  const sheetName = `${monthName} ${year}`;

  // Row 1: Month/Year header (merged cells, centered)
  worksheet.mergeCells('A1:G1');
  const headerCell = worksheet.getCell('A1');
  headerCell.value = sheetName;
  headerCell.alignment = { horizontal: 'center', vertical: 'center' };
  headerCell.font = { bold: true, size: 14 };
  worksheet.getRow(1).height = 25;

  // Row 2: User names with display colors
  users.forEach((user, index) => {
    if (index < 7) { // Max 7 columns (A-G)
      const col = index + 1;
      const cell = worksheet.getCell(2, col);
      cell.value = user.name;
      cell.alignment = { horizontal: 'center', vertical: 'center' };
      cell.font = { bold: true };
      
      // Set fill color
      if (user.displayColor && user.displayColor !== '#FFFFFF') {
        const argbColor = normalizeColor(user.displayColor);
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: argbColor }
        };
      }
    }
  });
  worksheet.getRow(2).height = 20;

  // Row 3: Day headers (SUNDAY-SATURDAY)
  const dayHeaders = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  dayHeaders.forEach((day, index) => {
    const cell = worksheet.getCell(3, index + 1);
    cell.value = day;
    cell.alignment = { horizontal: 'center', vertical: 'center' };
    cell.font = { bold: true };
  });
  worksheet.getRow(3).height = 18;

  // Helper function to convert 24-hour to 12-hour format
  const convertTo12Hour = (timeStr) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    let h = parseInt(hours, 10);
    const m = parseInt(minutes, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    if (h > 12) h -= 12;
    if (h === 0) h = 12;

    if (m === 0) {
      return `${h} ${period}`;
    } else {
      return `${h}:${String(m).padStart(2, '0')} ${period}`;
    }
  };

  // Helper function to format event text
  const formatEventText = (event) => {
    const startTime = convertTo12Hour(event.startTime);
    const endTime = convertTo12Hour(event.endTime);
    const userName = event.users ? event.users[0] : 'Unknown';
    return `${userName} - ${event.title} @ ${startTime} - ${endTime}`;
  };

  // Generate calendar grid - calculate all dates first
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startDate = new Date(firstDay);
  startDate.setDate(startDate.getDate() - firstDay.getDay()); // Start from previous Sunday

  // Calculate end date: the Saturday after the last day of the month (complete the week)
  const endDate = new Date(lastDay);
  const daysUntilSaturday = 6 - lastDay.getDay(); // 0=Sun, 6=Sat
  endDate.setDate(endDate.getDate() + daysUntilSaturday);

  // Calculate how many weeks are needed
  const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const totalWeeks = Math.ceil(totalDays / 7);

  let currentRow = 4;

  // Build only the weeks needed for this month
  for (let week = 0; week < totalWeeks; week++) {
    // First pass: collect all day data for this week
    const weekRowData = [];

    // First pass: collect all day data for this week
    for (let day = 0; day < 7; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + week * 7 + day);
      const dateStr = currentDate.toISOString().split('T')[0];
      const isCurrentMonth = currentDate.getMonth() === monthIndex;

      // Get events for this date
      const events = dateEventsMap[dateStr] || [];

      weekRowData.push({
        date: currentDate,
        dateStr: dateStr,
        isCurrentMonth: isCurrentMonth,
        events: events
      });
    }

    // Calculate max events in this week and determine event row count
    let maxEventsInWeek = 0;
    for (let dayData of weekRowData) {
      maxEventsInWeek = Math.max(maxEventsInWeek, dayData.events.length);
    }

    // If any events exist in the week, use max event count; otherwise use default of 4
    const eventRowCount = maxEventsInWeek > 0 ? maxEventsInWeek : 4;

    // Second pass: fill in all cells for this week horizontally
    let rowOffset = 0;

    // Date row - always show date numbers for all days (including prev/next month)
    for (let day = 0; day < 7; day++) {
      const dayData = weekRowData[day];
      const cell = worksheet.getCell(currentRow + rowOffset, day + 1);
      cell.value = dayData.date.getDate(); // Always show the date number
      
      if (dayData.isCurrentMonth) {
        cell.font = { bold: true };
      } else {
        // Gray out dates from other months
        cell.font = { color: { argb: 'FF999999' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F0F0' } };
      }
      cell.alignment = { horizontal: 'center', vertical: 'top' };
      worksheet.getRow(currentRow + rowOffset).height = 18;
    }
    rowOffset++;

    // Top padding row
    for (let day = 0; day < 7; day++) {
      worksheet.getCell(currentRow + rowOffset, day + 1).value = '';
      worksheet.getRow(currentRow + rowOffset).height = 15;
    }
    rowOffset++;

    // Event rows - allocate eventRowCount rows for all days
    for (let eventRowIndex = 0; eventRowIndex < eventRowCount; eventRowIndex++) {
      for (let day = 0; day < 7; day++) {
        const dayData = weekRowData[day];
        if (eventRowIndex < dayData.events.length) {
          const event = dayData.events[eventRowIndex];
          const eventText = formatEventText(event);
          const eventCell = worksheet.getCell(currentRow + rowOffset, day + 1);
          eventCell.value = eventText;
          eventCell.alignment = { horizontal: 'left', vertical: 'center', wrapText: true };

          // Color the event cell based on user's display color
          const user = users.find(u => u.name === (event.users ? event.users[0] : 'Unknown'));
          if (user && user.displayColor && user.displayColor !== '#FFFFFF') {
            const argbColor = normalizeColor(user.displayColor);
            eventCell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: argbColor }
            };
          }
          worksheet.getRow(currentRow + rowOffset).height = 18;
        }
      }
      rowOffset++;
    }

    // Bottom padding row
    for (let day = 0; day < 7; day++) {
      worksheet.getCell(currentRow + rowOffset, day + 1).value = '';
      worksheet.getRow(currentRow + rowOffset).height = 15;
    }
    rowOffset++;

    // Move to next week
    // Don't add extra spacing row - just move to next week's starting row
    currentRow += rowOffset;
  }

  // Add "End of the month" boundary row - populate all 7 columns
  currentRow++; // Move to the row after the last week
  for (let col = 1; col <= 7; col++) {
    worksheet.getCell(currentRow, col).value = 'End of the month';
  }
  worksheet.getRow(currentRow).height = 15;

  // Set column widths
  for (let col = 1; col <= 7; col++) {
    worksheet.getColumn(col).width = 18;
  }
}

/**
 * Normalize color format from #RRGGBB to FFRRGGBB (ExcelJS format)
 */
function normalizeColor(color) {
  if (!color) return 'FFFFFFFF';
  let hex = color.startsWith('#') ? color.slice(1) : color;
  if (hex.length === 8) return hex.toUpperCase();
  if (hex.length === 6) return 'FF' + hex.toUpperCase();
  return 'FFFFFFFF';
}

class ExcelGenerator {
  // Generate Excel file from events and users
  static async generateExcel(events, users, filePath) {
    // Read the original workbook to preserve sheets
    let workbook = new ExcelJS.Workbook();
    
    // Try to load existing workbook to preserve non-month sheets
    if (fs.existsSync(filePath)) {
      try {
        await workbook.xlsx.readFile(filePath);
      } catch (err) {
        console.log('Could not read existing workbook, creating new one');
        workbook = new ExcelJS.Workbook();
      }
    }

    // Build a hashmap: date (YYYY-MM-DD) -> array of events
    const dateEventsMap = {};
    events.forEach(event => {
      if (!dateEventsMap[event.date]) {
        dateEventsMap[event.date] = [];
      }
      dateEventsMap[event.date].push(event);
    });

    // Extract all months that have events
    const monthKeysFromEvents = new Set();
    events.forEach(event => {
      const monthKey = event.date.substring(0, 7); // YYYY-MM
      monthKeysFromEvents.add(monthKey);
    });

    // Track which sheets are month sheets (to regenerate them)
    const monthSheetPattern = /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}$/i;
    const sheetNamesToRemove = [];
    
    // Find existing month sheets to replace
    workbook.eachSheet((worksheet) => {
      if (monthSheetPattern.test(worksheet.name)) {
        sheetNamesToRemove.push(worksheet.name);
      }
    });

    // Remove old month sheets
    sheetNamesToRemove.forEach(sheetName => {
      const worksheet = workbook.getWorksheet(sheetName);
      if (worksheet) {
        workbook.removeWorksheet(worksheet.id);
      }
    });

    // Recreate month sheets for all months with events
    const months = Array.from(monthKeysFromEvents).sort();
    for (const monthKey of months) {
      const worksheet = workbook.addWorksheet(monthKey);
      await createMonthSheetFromData(worksheet, monthKey, users, dateEventsMap);
    }

    // Backup original file if it exists
    if (fs.existsSync(filePath)) {
      const fileExt = path.extname(filePath);
      const fileBaseName = path.basename(filePath, fileExt);
      
      // Check if already ends with _backup
      let backupPath;
      if (fileBaseName.endsWith('_backup')) {
        backupPath = filePath; // Don't backup again
      } else {
        backupPath = path.join(path.dirname(filePath), `${fileBaseName}_backup${fileExt}`);
        fs.copyFileSync(filePath, backupPath);
        console.log(`Backed up file to: ${backupPath}`);
      }
    }


    // Write workbook
    await workbook.xlsx.writeFile(filePath);
    console.log(`Excel file generated: ${filePath}`);
  }
}

module.exports = ExcelGenerator;
module.exports.createMonthSheetFromData = createMonthSheetFromData;
module.exports.normalizeColor = normalizeColor;
