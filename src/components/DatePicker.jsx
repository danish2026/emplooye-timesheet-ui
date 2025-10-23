import React from 'react';
import Input from './Input';

const DatePicker = ({ 
  label, 
  error, 
  value,
  onChange,
  max,
  min,
  ...props 
}) => {
  return (
    <Input
      type="date"
      label={label}
      error={error}
      value={value}
      onChange={onChange}
      max={max}
      min={min}
      {...props}
    />
  );
};

export default DatePicker;


