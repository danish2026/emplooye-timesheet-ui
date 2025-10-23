# API Examples & Sample Requests

This document provides complete examples of all API calls used in the Employee Timesheet Tracker application.

## Base Configuration

```javascript
// API Base URL (from .env)
const API_BASE_URL = 'https://api.example.com';

// All authenticated requests include:
Headers: {
  'Authorization': 'Bearer <jwt_token>',
  'Content-Type': 'application/json'
}
```

## Authentication

### Login

**Endpoint**: `POST /auth/login`

**Request**:
```javascript
// Using fetch
const response = await fetch('https://api.example.com/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'john.doe@example.com',
    password: 'password123'
  })
});

const data = await response.json();
```

**Request Body**:
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Success Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com"
  }
}
```

**Error Response** (401 Unauthorized):
```json
{
  "message": "Invalid credentials",
  "statusCode": 401
}
```

**Using Axios**:
```javascript
import axios from 'axios';

const login = async (credentials) => {
  const response = await axios.post('https://api.example.com/auth/login', {
    email: credentials.email,
    password: credentials.password
  });
  return response.data;
};
```

---

## Timesheets

### Get All Timesheets (with optional filters)

**Endpoint**: `GET /timesheets?from=YYYY-MM-DD&to=YYYY-MM-DD`

**Request**:
```javascript
// Using fetch with query parameters
const token = localStorage.getItem('ts_token');
const params = new URLSearchParams({
  from: '2024-01-01',
  to: '2024-01-31'
});

const response = await fetch(`https://api.example.com/timesheets?${params}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
});

const timesheets = await response.json();
```

**Query Parameters** (all optional):
- `from` (string): Start date in YYYY-MM-DD format
- `to` (string): End date in YYYY-MM-DD format
- `search` (string): Search term for task or remarks

**Success Response** (200 OK):
```json
[
  {
    "id": 1,
    "date": "2024-01-15",
    "task": "Frontend development - Dashboard implementation",
    "hours": 8,
    "remarks": "Completed user interface and integrated with API",
    "createdAt": "2024-01-15T09:00:00.000Z",
    "updatedAt": "2024-01-15T09:00:00.000Z"
  },
  {
    "id": 2,
    "date": "2024-01-16",
    "task": "Backend API integration",
    "hours": 6.5,
    "remarks": "Connected all endpoints and added error handling",
    "createdAt": "2024-01-16T10:00:00.000Z",
    "updatedAt": "2024-01-16T10:00:00.000Z"
  },
  {
    "id": 3,
    "date": "2024-01-17",
    "task": "Code review and testing",
    "hours": 4,
    "remarks": null,
    "createdAt": "2024-01-17T11:00:00.000Z",
    "updatedAt": "2024-01-17T11:00:00.000Z"
  }
]
```

**Using Axios**:
```javascript
import axios from 'axios';

const getTimesheets = async (filters) => {
  const token = localStorage.getItem('ts_token');
  const response = await axios.get('https://api.example.com/timesheets', {
    params: filters, // { from: '2024-01-01', to: '2024-01-31' }
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};
```

---

### Get Single Timesheet

**Endpoint**: `GET /timesheets/:id`

**Request**:
```javascript
// Using fetch
const token = localStorage.getItem('ts_token');
const timesheetId = 1;

const response = await fetch(`https://api.example.com/timesheets/${timesheetId}`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
});

const timesheet = await response.json();
```

**Success Response** (200 OK):
```json
{
  "id": 1,
  "date": "2024-01-15",
  "task": "Frontend development - Dashboard implementation",
  "hours": 8,
  "remarks": "Completed user interface and integrated with API",
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-15T09:00:00.000Z"
}
```

**Error Response** (404 Not Found):
```json
{
  "message": "Timesheet not found",
  "statusCode": 404
}
```

---

### Create New Timesheet

**Endpoint**: `POST /timesheets`

**Request**:
```javascript
// Using fetch
const token = localStorage.getItem('ts_token');

const response = await fetch('https://api.example.com/timesheets', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    date: '2024-01-20',
    task: 'Performance optimization',
    hours: 7.5,
    remarks: 'Optimized database queries and reduced load time by 40%'
  })
});

const createdTimesheet = await response.json();
```

**Request Body**:
```json
{
  "date": "2024-01-20",
  "task": "Performance optimization",
  "hours": 7.5,
  "remarks": "Optimized database queries and reduced load time by 40%"
}
```

**Field Requirements**:
- `date` (required): string, format YYYY-MM-DD
- `task` (required): string, max 500 characters
- `hours` (required): number, between 0.25 and 24
- `remarks` (optional): string, max 1000 characters

**Success Response** (201 Created):
```json
{
  "id": 4,
  "date": "2024-01-20",
  "task": "Performance optimization",
  "hours": 7.5,
  "remarks": "Optimized database queries and reduced load time by 40%",
  "createdAt": "2024-01-20T14:30:00.000Z",
  "updatedAt": "2024-01-20T14:30:00.000Z"
}
```

**Validation Error Response** (400 Bad Request):
```json
{
  "message": ["hours must not be greater than 24", "task should not be empty"],
  "error": "Bad Request",
  "statusCode": 400
}
```

**Using Axios**:
```javascript
import axios from 'axios';

const createTimesheet = async (data) => {
  const token = localStorage.getItem('ts_token');
  const response = await axios.post('https://api.example.com/timesheets', data, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};
```

---

### Update Timesheet

**Endpoint**: `PUT /timesheets/:id`

**Request**:
```javascript
// Using fetch
const token = localStorage.getItem('ts_token');
const timesheetId = 1;

const response = await fetch(`https://api.example.com/timesheets/${timesheetId}`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    date: '2024-01-15',
    task: 'Frontend development - Dashboard implementation (Updated)',
    hours: 6,
    remarks: 'Completed ahead of schedule'
  })
});

const updatedTimesheet = await response.json();
```

**Request Body** (all fields optional, send only what needs to be updated):
```json
{
  "date": "2024-01-15",
  "task": "Frontend development - Dashboard implementation (Updated)",
  "hours": 6,
  "remarks": "Completed ahead of schedule"
}
```

**Success Response** (200 OK):
```json
{
  "id": 1,
  "date": "2024-01-15",
  "task": "Frontend development - Dashboard implementation (Updated)",
  "hours": 6,
  "remarks": "Completed ahead of schedule",
  "createdAt": "2024-01-15T09:00:00.000Z",
  "updatedAt": "2024-01-20T15:00:00.000Z"
}
```

**Using Axios**:
```javascript
import axios from 'axios';

const updateTimesheet = async (id, data) => {
  const token = localStorage.getItem('ts_token');
  const response = await axios.put(`https://api.example.com/timesheets/${id}`, data, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};
```

---

### Delete Timesheet

**Endpoint**: `DELETE /timesheets/:id`

**Request**:
```javascript
// Using fetch
const token = localStorage.getItem('ts_token');
const timesheetId = 1;

const response = await fetch(`https://api.example.com/timesheets/${timesheetId}`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
});

const result = await response.json();
```

**Success Response** (200 OK):
```json
{
  "success": true
}
```

**Alternative Success Response**:
```json
{
  "message": "Timesheet deleted successfully"
}
```

**Error Response** (404 Not Found):
```json
{
  "message": "Timesheet not found",
  "statusCode": 404
}
```

**Using Axios**:
```javascript
import axios from 'axios';

const deleteTimesheet = async (id) => {
  const token = localStorage.getItem('ts_token');
  const response = await axios.delete(`https://api.example.com/timesheets/${id}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.data;
};
```

---

## Complete API Client Example

Here's a complete example of an API client with all methods:

```javascript
import axios from 'axios';

const API_BASE_URL = 'https://api.example.com';
const TOKEN_KEY = 'ts_token';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - attach token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
export const api = {
  // Authentication
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  // Timesheets
  getTimesheets: async (params) => {
    const response = await apiClient.get('/timesheets', { params });
    return response.data;
  },

  getTimesheetById: async (id) => {
    const response = await apiClient.get(`/timesheets/${id}`);
    return response.data;
  },

  createTimesheet: async (data) => {
    const response = await apiClient.post('/timesheets', data);
    return response.data;
  },

  updateTimesheet: async (id, data) => {
    const response = await apiClient.put(`/timesheets/${id}`, data);
    return response.data;
  },

  deleteTimesheet: async (id) => {
    const response = await apiClient.delete(`/timesheets/${id}`);
    return response.data;
  },
};
```

## Error Handling

All endpoints may return these common errors:

**401 Unauthorized**:
```json
{
  "message": "Unauthorized",
  "statusCode": 401
}
```

**500 Internal Server Error**:
```json
{
  "message": "Internal server error",
  "statusCode": 500
}
```

## Testing with cURL

### Login
```bash
curl -X POST https://api.example.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@example.com","password":"password123"}'
```

### Get Timesheets
```bash
curl -X GET "https://api.example.com/timesheets?from=2024-01-01&to=2024-01-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Timesheet
```bash
curl -X POST https://api.example.com/timesheets \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"date":"2024-01-20","task":"Development work","hours":8,"remarks":"Completed tasks"}'
```

### Update Timesheet
```bash
curl -X PUT https://api.example.com/timesheets/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"hours":6,"remarks":"Updated entry"}'
```

### Delete Timesheet
```bash
curl -X DELETE https://api.example.com/timesheets/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

**Note**: Replace `https://api.example.com` with your actual NestJS backend URL and `YOUR_JWT_TOKEN` with the actual token received from login.


