// 1. Initial sample tickets list
export const initialTickets = [
  {
    id: 'TCK-001',
    user: 'Aman Joshi',
    role: 'Patient',
    subject: 'Login issue',
    category: 'Technical',
    priority: 'High',
    status: 'In Progress',
    statusDotColor: 'retro-vibe',
    createdDate: '10 Apr 2026',
    lastUpdated: '12 Apr 2026'
  },
  {
    id: 'TCK-002',
    user: 'Aman Joshi',
    role: 'Patient',
    subject: 'Payment failed',
    category: 'Billing',
    priority: 'High',
    status: 'Resolved',
    statusDotColor: 'liberty-green',
    createdDate: '09 Apr 2026',
    lastUpdated: '11 Apr 2026'
  },
  {
    id: 'TCK-003',
    user: 'Aman Joshi',
    role: 'Patient',
    subject: 'App crashing',
    category: 'Technical',
    priority: 'High',
    status: 'Closed',
    statusDotColor: 'whero-red',
    createdDate: '08 Apr 2026',
    lastUpdated: '10 Apr 2026'
  },
  {
    id: 'TCK-004',
    user: 'Aman Joshi',
    role: 'Provider',
    subject: 'Profile update error',
    category: 'Account',
    priority: 'High',
    status: 'Open',
    statusDotColor: 'azul',
    createdDate: '07 Apr 2026',
    lastUpdated: '09 Apr 2026'
  },
  {
    id: 'TCK-005',
    user: 'Aman Joshi',
    role: 'Patient',
    subject: 'Slow loading',
    category: 'Technical',
    priority: 'High',
    status: 'Resolved',
    statusDotColor: 'liberty-green',
    createdDate: '12 Apr 2026',
    lastUpdated: '12 Apr 2026'
  }
];

// 2. Dropdown Filter Options
export const statusOptions = [
  { label: 'All Status', color: null },
  { label: 'Open', color: 'azul' },
  { label: 'In Progress', color: 'retro-vibe' },
  { label: 'Resolved', color: 'liberty-green' },
  { label: 'Closed', color: 'whero-red' }
];

export const editStatusOptions = ['Open', 'In Progress', 'Resolved', 'Closed'];

export const categoryOptions = [
  'Category',
  'Technical Issue',
  'Appointment Issue',
  'Billing / Payment',
  'Records / Reports',
  'Account / Profile',
  'Other'
];

export const roleOptions = [
  'Role',
  'Patient',
  'Provider'
];

// 3. Support Agents List
export const agentOptions = [
  'Aarav Shah',
  'Priya Sharma',
  'Vikram Malhotra',
  'Sneha Patel'
];

// 4. Sample Chat Messages
export const sampleTicketMessages = [
  {
    id: 1,
    sender: 'Riya (Patient)',
    time: '10:30 AM',
    text: 'I am unable to log in to my account.',
    isUser: true
  },
  {
    id: 2,
    sender: 'Doctor',
    time: '11:00 AM',
    text: 'Please try resetting your password.',
    isUser: false
  },
  {
    id: 3,
    sender: 'Riya (Patient)',
    time: '01:15 AM',
    text: 'I tried, but still facing the same issue.',
    isUser: true
  }
];
