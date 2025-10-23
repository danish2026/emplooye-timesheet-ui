import { VALIDATION_RULES } from './constants';

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return 'Email is required';
  if (!emailRegex.test(email)) return 'Invalid email format';
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
};

export const validateDate = (date) => {
  if (!date) return 'Date is required';
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return 'Invalid date';
  return null;
};

export const validateTask = (task) => {
  if (!task || !task.trim()) return 'Task is required';
  if (task.length > VALIDATION_RULES.MAX_TASK_LENGTH) {
    return `Task must be less than ${VALIDATION_RULES.MAX_TASK_LENGTH} characters`;
  }
  return null;
};

export const validateHours = (hours) => {
  if (hours === null || hours === undefined || hours === '') {
    return 'Hours is required';
  }
  const hoursNum = parseFloat(hours);
  if (isNaN(hoursNum)) return 'Hours must be a number';
  if (hoursNum <= VALIDATION_RULES.MIN_HOURS) {
    return `Hours must be greater than ${VALIDATION_RULES.MIN_HOURS}`;
  }
  if (hoursNum > VALIDATION_RULES.MAX_HOURS) {
    return `Hours cannot exceed ${VALIDATION_RULES.MAX_HOURS}`;
  }
  return null;
};

export const validateRemarks = (remarks) => {
  if (remarks && remarks.length > VALIDATION_RULES.MAX_REMARKS_LENGTH) {
    return `Remarks must be less than ${VALIDATION_RULES.MAX_REMARKS_LENGTH} characters`;
  }
  return null;
};

export const validateTimesheetForm = (data) => {
  const errors = {};
  
  const dateError = validateDate(data.date);
  if (dateError) errors.date = dateError;
  
  const taskError = validateTask(data.task);
  if (taskError) errors.task = taskError;
  
  const hoursError = validateHours(data.hours);
  if (hoursError) errors.hours = hoursError;
  
  const remarksError = validateRemarks(data.remarks);
  if (remarksError) errors.remarks = remarksError;
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};


