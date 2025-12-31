const ExcelJS = require('exceljs');
const path = require('path');
const { createMonthSheetFromData } = require('./excelGenerator');

/**
 * Generate a blank calendar Excel file for a given year
 * Creates 12 monthly sheets with proper skeleton structure using unified data model
 * @param {number} year - The year to generate calendar for (e.g., 2026)
 * @param {string} filePath - Path to save the Excel file
 * @param {Array} users - Array of user objects with name and displayColor
 * @returns {Promise<void>}
 */
async function generateYearCalendar(year, filePath, users = []) {
  const workbook = new ExcelJS.Workbook();
  
  // Use provided users or default to John Doe
  const calendarUsers = users && users.length > 0 ? users : [
    { name: 'John Doe', displayColor: '#4169E1' }
  ];

  // Build hashmap: date (YYYY-MM-DD) -> events array (all empty for blank calendar)
  const dateEventsMap = generateAllDatesForYear(year);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Create sheets for each month
  for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
    const monthName = monthNames[monthIndex];
    const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const sheetName = `${monthName} ${year}`; // Use full month name for sheet
    const worksheet = workbook.addWorksheet(sheetName);

    // Use shared function with blank events
    await createMonthSheetFromData(worksheet, monthKey, calendarUsers, dateEventsMap);
  }

  // Set column widths for all sheets
  workbook.eachSheet((worksheet) => {
    for (let col = 1; col <= 7; col++) {
      worksheet.getColumn(col).width = 18;
    }
  });

  await workbook.xlsx.writeFile(filePath);
  console.log(`Calendar generated for ${year}: ${filePath}`);
}

/**
 * Generate a hashmap of all dates in a year (with empty event arrays)
 * Includes dates from previous/next year if they appear in first/last week
 * Only generates weeks that are actually needed for the month display
 * @param {number} year - Year to generate dates for
 * @returns {Object} Map of date strings (YYYY-MM-DD) to empty event arrays
 */
function generateAllDatesForYear(year) {
  const dateEventsMap = {};

  // Generate for all 12 months
  for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    
    // Start from previous Sunday (might be in previous month/year)
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    // End date: the Saturday after the last day of the month (complete the week)
    const endDate = new Date(lastDay);
    const daysUntilSaturday = 6 - lastDay.getDay(); // 0=Sun, 6=Sat
    endDate.setDate(endDate.getDate() + daysUntilSaturday);

    // Generate all dates from startDate to endDate
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Initialize with empty array if not already present
      if (!dateEventsMap[dateStr]) {
        dateEventsMap[dateStr] = [];
      }
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  return dateEventsMap;
}

module.exports = {
  generateYearCalendar
};
