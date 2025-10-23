import { format, subDays, addDays } from 'date-fns';

// Mock user data
export const MOCK_USER = {
  id: 1,
  name: 'John Doe',
  email: 'john.doe@example.com',
};

// Mock JWT token
export const MOCK_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

// Generate mock timesheet entries
const generateMockTimesheets = () => {
  const timesheets = [];
  const today = new Date();
  
  const tasks = [
    'Frontend development - Dashboard',
    'Backend API integration',
    'Code review and testing',
    'Meeting with client',
    'Bug fixes and optimization',
    'Documentation writing',
    'Database schema design',
    'UI/UX improvements',
    'Performance optimization',
    'Security audit',
    'Feature development',
    'Sprint planning meeting',
  ];
  
  const remarks = [
    'Completed ahead of schedule',
    'Blocked by dependencies',
    'Need to revisit tomorrow',
    'Successfully deployed',
    '',
    'Requires additional testing',
    'Client feedback incorporated',
    '',
    'Code refactored for better performance',
    '',
  ];
  
  // Generate entries for the last 30 days
  for (let i = 0; i < 30; i++) {
    const date = subDays(today, i);
    const numEntries = Math.floor(Math.random() * 3) + 1; // 1-3 entries per day
    
    for (let j = 0; j < numEntries; j++) {
      timesheets.push({
        id: timesheets.length + 1,
        date: format(date, 'yyyy-MM-dd'),
        task: tasks[Math.floor(Math.random() * tasks.length)],
        hours: parseFloat((Math.random() * 7 + 1).toFixed(2)), // 1-8 hours
        remarks: remarks[Math.floor(Math.random() * remarks.length)],
        createdAt: date.toISOString(),
        updatedAt: date.toISOString(),
      });
    }
  }
  
  return timesheets.sort((a, b) => new Date(b.date) - new Date(a.date));
};

let mockTimesheets = generateMockTimesheets();
let nextId = mockTimesheets.length + 1;

// Mock API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // Auth endpoints
  login: async (credentials) => {
    await delay();
    
    if (credentials.email === 'john.doe@example.com' && credentials.password === 'password') {
      return {
        token: MOCK_TOKEN,
        user: MOCK_USER,
      };
    }
    
    throw new Error('Invalid credentials');
  },
  
  // Timesheet endpoints
  getTimesheets: async (params = {}) => {
    await delay();
    
    let filtered = [...mockTimesheets];
    
    // Filter by date range
    if (params.from) {
      filtered = filtered.filter(t => t.date >= params.from);
    }
    if (params.to) {
      filtered = filtered.filter(t => t.date <= params.to);
    }
    
    // Search by task
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      filtered = filtered.filter(t => 
        t.task.toLowerCase().includes(searchLower) ||
        (t.remarks && t.remarks.toLowerCase().includes(searchLower))
      );
    }
    
    return filtered;
  },
  
  getTimesheetById: async (id) => {
    await delay();
    const timesheet = mockTimesheets.find(t => t.id === parseInt(id));
    if (!timesheet) {
      throw new Error('Timesheet not found');
    }
    return timesheet;
  },
  
  createTimesheet: async (data) => {
    await delay();
    
    const newTimesheet = {
      id: nextId++,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockTimesheets = [newTimesheet, ...mockTimesheets];
    return newTimesheet;
  },
  
  updateTimesheet: async (id, data) => {
    await delay();
    
    const index = mockTimesheets.findIndex(t => t.id === parseInt(id));
    if (index === -1) {
      throw new Error('Timesheet not found');
    }
    
    const updated = {
      ...mockTimesheets[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    mockTimesheets[index] = updated;
    return updated;
  },
  
  deleteTimesheet: async (id) => {
    await delay();
    
    const index = mockTimesheets.findIndex(t => t.id === parseInt(id));
    if (index === -1) {
      throw new Error('Timesheet not found');
    }
    
    mockTimesheets = mockTimesheets.filter(t => t.id !== parseInt(id));
    return { success: true };
  },
};


