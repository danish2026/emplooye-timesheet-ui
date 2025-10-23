export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';
export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';
export const TOKEN_KEY = 'ts_token';
export const USER_KEY = 'ts_user';

export const DATE_FORMAT = 'yyyy-MM-dd';
export const DISPLAY_DATE_FORMAT = 'MMM dd, yyyy';

export const VALIDATION_RULES = {
  MAX_HOURS: 24,
  MIN_HOURS: 0.25,
  MAX_TASK_LENGTH: 500,
  MAX_REMARKS_LENGTH: 1000,
};


