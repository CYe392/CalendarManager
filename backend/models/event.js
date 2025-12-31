const { v4: uuidv4 } = require('uuid');

// In-memory event store
let events = [];

// Event data model with CRUD operations
class EventStore {
  // Add a new event
  static addEvent(eventData) {
    const event = {
      id: uuidv4(),
      title: eventData.title,
      startTime: eventData.startTime,
      endTime: eventData.endTime,
      date: eventData.date, // YYYY-MM-DD
      users: eventData.users || [], // Array of user names
      recurring: eventData.recurring || false,
      recurrencePattern: eventData.recurrencePattern || { frequency: 'monthly' }
    };
    events.push(event);
    return event;
  }

  // Update an event
  static updateEvent(eventId, eventData) {
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) return null;
    
    events[index] = {
      ...events[index],
      ...eventData,
      id: events[index].id // Preserve ID
    };
    return events[index];
  }

  // Update all instances of a recurring event
  static updateRecurringEvent(eventId, eventData) {
    const event = events.find(e => e.id === eventId);
    if (!event || !event.recurring) return null;

    const baseDate = new Date(event.date);
    events = events.map(e => {
      if (e.recurring && e.title === event.title && e.users.join(',') === event.users.join(',')) {
        return {
          ...e,
          ...eventData,
          id: e.id // Preserve ID
        };
      }
      return e;
    });
    return true;
  }

  // Delete an event
  static deleteEvent(eventId) {
    const index = events.findIndex(e => e.id === eventId);
    if (index === -1) return false;
    events.splice(index, 1);
    return true;
  }

  // Delete all instances of a recurring event
  static deleteRecurringEvent(eventId) {
    const event = events.find(e => e.id === eventId);
    if (!event || !event.recurring) return false;

    events = events.filter(e => !(e.recurring && e.title === event.title && e.users.join(',') === event.users.join(',')));
    return true;
  }

  // Get all events
  static getAllEvents() {
    return events;
  }

  // Get events by month (YYYY-MM)
  static getEventsByMonth(yearMonth) {
    return events.filter(e => e.date.startsWith(yearMonth));
  }

  // Get events by user
  static getEventsByUser(userName) {
    return events.filter(e => e.users.includes(userName));
  }

  // Get events by month and user
  static getEventsByMonthAndUser(yearMonth, userName) {
    return events.filter(e => 
      e.date.startsWith(yearMonth) && e.users.includes(userName)
    );
  }

  // Get events by date
  static getEventsByDate(date) {
    return events.filter(e => e.date === date);
  }

  // Clear all events
  static clear() {
    events = [];
  }

  // Load events from array (used by Excel parser)
  static loadEvents(eventArray) {
    events = eventArray;
  }

  // Get current events array
  static getEvents() {
    return events;
  }
}

module.exports = EventStore;
