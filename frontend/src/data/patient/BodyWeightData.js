export const bodyWeightRangeData = {
  Day: { labels: ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'], values: [64.1, 64.3, 64.7, 65, 65.2, 65.5] },
  Week: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [64, 64.8, 65, 65.3, 65, 65.5, 66] },
  Month: { labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'], values: [64.2, 64.5, 64.7, 65, 65.2, 65.5] },
};

export const initialBodyWeightEntries = [
  { id: 1, weight: '65', date: 'Today, 8:00 AM', source: 'Synced from Device' },
  { id: 2, weight: '65', date: 'Today, 8:00 AM', source: 'Added Manually' },
];

export const initialCurrentWeight = '65.5';
