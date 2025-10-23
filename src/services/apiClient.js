import axios from 'axios';
import { API_BASE_URL, USE_MOCK_DATA } from '../utils/constants';
import { storage } from '../utils/storage';
import { mockApi } from './mockData';

/**
 * Axios instance with base configuration
 * 
 * Example usage:
 * - GET: apiClient.get('/timesheets', { params: { from: '2024-01-01', to: '2024-01-31' } })
 * - POST: apiClient.post('/timesheets', { date: '2024-01-15', task: 'Development', hours: 8 })
 * - PUT: apiClient.put('/timesheets/123', { hours: 6 })
 * - DELETE: apiClient.delete('/timesheets/123')
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - attach JWT token to all requests
apiClient.interceptors.request.use(
  (config) => {
    const token = storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle 401 errors and redirect to login
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored credentials
      storage.clear();
      
      // Redirect to login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

/**
 * Wrapper around apiClient that switches between real API and mock data
 */
export const api = {
  /**
   * POST /auth/login
   * Request: { email: string, password: string }
   * Response: { token: string, user: { id: number, name: string, email: string } }
   */
  login: async (credentials) => {
    if (USE_MOCK_DATA) {
      return mockApi.login(credentials);
    }
    
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },
  
  /**
   * GET /timesheets?from=YYYY-MM-DD&to=YYYY-MM-DD
   * Optional query params: { from?: string, to?: string, search?: string }
   * Response: Array of timesheet objects
   */
  getTimesheets: async (params) => {
    if (USE_MOCK_DATA) {
      return mockApi.getTimesheets(params);
    }
    
    // Filter out empty search params to avoid sending empty strings
    const cleanParams = {};
    if (params?.from) cleanParams.from = params.from;
    if (params?.to) cleanParams.to = params.to;
    if (params?.search && params.search.trim()) cleanParams.search = params.search.trim();
    
    const response = await apiClient.get('/timesheets', { params: cleanParams });
    return response.data;
  },
  
  /**
   * GET /timesheets/:id
   * Response: Single timesheet object
   */
  getTimesheetById: async (id) => {
    if (USE_MOCK_DATA) {
      return mockApi.getTimesheetById(id);
    }
    
    const response = await apiClient.get(`/timesheets/${id}`);
    return response.data;
  },
  
  /**
   * POST /timesheets
   * Request: { date: "YYYY-MM-DD", task: string, hours: number, remarks?: string }
   * Response: Created timesheet object with id
   */
  createTimesheet: async (data) => {
    if (USE_MOCK_DATA) {
      return mockApi.createTimesheet(data);
    }
    
    const response = await apiClient.post('/timesheets', data);
    return response.data;
  },
  
  /**
   * PUT /timesheets/:id
   * Request: { date?: "YYYY-MM-DD", task?: string, hours?: number, remarks?: string }
   * Response: Updated timesheet object
   */
  updateTimesheet: async (id, data) => {
    if (USE_MOCK_DATA) {
      return mockApi.updateTimesheet(id, data);
    }
    
    const response = await apiClient.put(`/timesheets/${id}`, data);
    return response.data;
  },
  
  /**
   * DELETE /timesheets/:id
   * Response: { success: true } or error
   */
  deleteTimesheet: async (id) => {
    if (USE_MOCK_DATA) {
      return mockApi.deleteTimesheet(id);
    }
    
    const response = await apiClient.delete(`/timesheets/${id}`);
    return response.data;
  },
};

export default apiClient;
