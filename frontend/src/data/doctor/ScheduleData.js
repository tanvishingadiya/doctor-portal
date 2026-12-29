// Dummy data for Doctor > Schedule.
// Replace with API data later.

// Default schedule slots for the weekly calendar.
const usualRow = [
  'audio',
  'pending',
  'video',
  'conference',
  'available',
  'available',
  'weekend',
];

// Dummy weekly schedule records.
// One array per time row, Monday to Sunday.
export const weekSlots = [
  ['available', 'available', 'available', 'conference', 'meeting', 'available', 'weekend'],
  ['available', 'available', 'available', 'conference', 'available', 'available', 'weekend'],
  ...Array(8).fill(usualRow),
];

// Dummy exception records.
export const exceptions = [
  ['March 19: Thursday', 'Conference Day'],
  ['March 16: Monday', 'Limited Slots'],
  ['March 17: Tuesday', 'Limited Slots'],
  ['March 17: Tuesday', 'Limited Slots'],
];

// Dummy recurring schedule records.
export const recurring = [
  ['Every Sunday', 'Holiday'],
  ['Every Friday', 'Meeting'],
  ['Every Thursday', 'Conference'],
];

// Dummy daily schedule records displayed in Monthly View.
export const daySchedule = [
  {
    id: 1,
    start: '9:00 am',
    end: '12:00 pm',
    status: 'Available',
    type: 'available',
    description: '30 minute slots, Audio Video enabled',
    stats: ['4 Slots total', '2 Slots available'],
  },
  {
    id: 2,
    start: '12:00 pm',
    end: '2:00 pm',
    status: 'Available',
    type: 'available',
    description: '30 minute slots, Audio Video enabled',
    stats: ['4 Slots total', '2 Slots available'],
  },
  {
    id: 3,
    start: '2:00 pm',
    end: '3:00 pm',
    status: 'Blocked',
    type: 'blocked',
    description: 'Lunch Break',
    stats: [],
  },
  {
    id: 4,
    start: '3:00 pm',
    end: '6:00 pm',
    status: 'Booked',
    type: 'booked',
    description: '30 minute slots, Audio Video enabled',
    stats: ['4 Slots total', '4 Slots Booked'],
  },
  {
    id: 5,
    start: '6:00 pm',
    end: '7:00 pm',
    status: 'Pending Request',
    type: 'pending',
    description: '30 minute slots, Audio Video enabled',
    stats: ['4 Slots total', '1 Slot Request Pending'],
  },
];