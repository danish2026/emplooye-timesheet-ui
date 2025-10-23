import { format, parseISO } from 'date-fns';
import { DISPLAY_DATE_FORMAT } from './constants';

export const formatDate = (date, formatStr = DISPLAY_DATE_FORMAT) => {
  if (!date) return '';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

export const formatHours = (hours) => {
  if (hours === null || hours === undefined) return '0';
  return parseFloat(hours).toFixed(2);
};

export const exportToCSV = (data, filename = 'timesheets.csv') => {
  if (!data || data.length === 0) return;
  
  // Define headers
  const headers = ['Date', 'Task', 'Hours', 'Remarks'];
  
  // Convert data to CSV format
  const csvContent = [
    headers.join(','),
    ...data.map(row => [
      row.date,
      `"${row.task.replace(/"/g, '""')}"`, // Escape quotes in task
      row.hours,
      `"${(row.remarks || '').replace(/"/g, '""')}"`, // Escape quotes in remarks
    ].join(','))
  ].join('\n');
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


