const ExcelJS = require('exceljs');
const path = require('path');

class ExcelParser {
  // Parse Excel file and extract events and users
  static async parseExcel(filePath) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const users = [];
    const events = [];
    const availableMonths = []; // Track all months from sheet names

    // Process each sheet
    workbook.eachSheet((worksheet) => {
      // Validate sheet name - check if it's a month pattern (Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec)
      const monthPattern = /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}$/i;
      if (!monthPattern.test(worksheet.name)) {
        // Skip non-month sheets (like "Daily Plan")
        console.log(`Skipping non-month sheet: ${worksheet.name}`);
        return;
      }

      console.log(`Parsing sheet: ${worksheet.name}`);

      // Extract year and month from sheet name
      const [monthName, year] = worksheet.name.split(' ');
      const monthMap = {
        'january': '01', 'february': '02', 'march': '03', 'april': '04',
        'may': '05', 'june': '06', 'july': '07', 'august': '08',
        'september': '09', 'october': '10', 'november': '11', 'december': '12'
      };
      const monthNum = monthMap[monthName.toLowerCase()];
      const yearMonth = `${year}-${monthNum}`;
      
      // Add month to available months list
      if (!availableMonths.includes(yearMonth)) {
        availableMonths.push(yearMonth);
      }

      // Row 2: Extract users and their display colors
      const userRow = worksheet.getRow(2);
      for (let col = 1; col <= 7; col++) { // Columns A-G (7 days of week)
        const cell = userRow.getCell(col);
        if (cell.value) {
          const user = {
            name: cell.value.toString(),
            displayColor: cell.fill && cell.fill.fgColor ? 
              (cell.fill.fgColor.argb || cell.fill.fgColor.rgb || '#FFFFFF') : '#FFFFFF'
          };
          // Avoid duplicates
          if (!users.find(u => u.name === user.name)) {
            users.push(user);
          }
        }
      }

      // Row 3 contains day headers (SUNDAY, MONDAY, etc.)
      // Rows 4+ contain dates and events
      // Create hashmap: date -> array of events
      const dateEventsMap = {};

      for (let row = 4; row <= worksheet.rowCount; row++) {
        const wsRow = worksheet.getRow(row);
        const firstCell = wsRow.getCell(1);

        // Check if this is a date cell (contains a number)
        if (firstCell.value && Number.isInteger(firstCell.value)) {
          const dateNum = firstCell.value;
          const dateKey = `${yearMonth}-${String(dateNum).padStart(2, '0')}`;
          
          // Initialize the date in hashmap if not exists
          if (!dateEventsMap[dateKey]) {
            dateEventsMap[dateKey] = [];
          }

          // Now scan down to find event rows for this date
          // Stop when we hit the next date (7 days ahead) or "End of the month"
          const nextDateNum = dateNum + 7;
          
          for (let eventRow = row + 1; eventRow <= worksheet.rowCount; eventRow++) {
            const eventRowData = worksheet.getRow(eventRow);
            const firstCellOfRow = eventRowData.getCell(1);
            const cellValue = firstCellOfRow.value;

            // Check if we've hit the next date or end of month
            if (cellValue) {
              if (Number.isInteger(cellValue) && cellValue === nextDateNum) {
                break; // Found next date, stop collecting events for current date
              }
              if (typeof cellValue === 'string' && cellValue === 'End of the month') {
                break; // Hit end of month boundary, stop
              }
              
              // This is an event cell - must be a non-empty string that's not a day header
              if (typeof cellValue === 'string') {
                const eventText = cellValue.toString().trim();
                const dayHeaders = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
                
                if (eventText && !dayHeaders.includes(eventText.toUpperCase())) {
                  // Parse the event and add to hashmap
                  const parsedEvent = ExcelParser.parseEventText(eventText, dateKey, yearMonth);
                  if (parsedEvent) {
                    dateEventsMap[dateKey].push(parsedEvent);
                  }
                }
              }
            } else {
              // Empty cell, skip it (continue scanning for events)
              continue;
            }
          }
        }
      }

      // Convert hashmap to events array
      for (const dateKey in dateEventsMap) {
        events.push(...dateEventsMap[dateKey]);
      }
    });

    // Sort months chronologically
    availableMonths.sort();
    
    return { users, events, availableMonths };
  }

  // Parse event text format: "User - Title @ HH:MM AM/PM - HH:MM AM/PM"
  static parseEventText(eventText, date, yearMonth) {
    // Format: "Anne - Tennis @ 2 PM - 3 PM"
    // Format: "Serena - Soccer @ 2:30 PM - 5 PM"
    const eventPattern = /^(.+?)\s*-\s*(.+?)\s*@\s*(.+?)\s*-\s*(.+?)$/;
    const match = eventText.match(eventPattern);

    if (!match) {
      console.log(`Could not parse event: ${eventText}`);
      return null;
    }

    const userName = match[1].trim();
    const title = match[2].trim();
    const startTimeStr = match[3].trim();
    const endTimeStr = match[4].trim();

    // Convert 12-hour to 24-hour format
    const startTime = ExcelParser.convertTo24Hour(startTimeStr);
    const endTime = ExcelParser.convertTo24Hour(endTimeStr);

    if (!startTime || !endTime) {
      console.log(`Could not parse times: ${startTimeStr} - ${endTimeStr}`);
      return null;
    }

    return {
      id: require('uuid').v4(),
      title,
      startTime,
      endTime,
      date,
      users: [userName],
      recurring: false,
      recurrencePattern: { frequency: 'monthly' }
    };
  }

  // Convert 12-hour time format to 24-hour (HH:MM)
  static convertTo24Hour(timeStr) {
    // "2 PM" or "2:30 PM" or "14:00"
    const trimmed = timeStr.trim();
    const timePattern = /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i;
    const match = trimmed.match(timePattern);

    if (!match) {
      return null;
    }

    let hours = parseInt(match[1], 10);
    const minutes = match[2] ? parseInt(match[2], 10) : 0;
    const period = match[3].toUpperCase();

    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }
}

module.exports = ExcelParser;
