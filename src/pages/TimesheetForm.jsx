import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../services/apiClient';
import { validateTimesheetForm } from '../utils/validation';
import Button from '../components/Button';
import Input from '../components/Input';
import DatePicker from '../components/DatePicker';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const TimesheetForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    task: '',
    hours: '',
    remarks: '',
  });
  
  const [errors, setErrors] = useState({});
  
  useEffect(() => {
    if (isEditMode) {
      loadTimesheet();
    }
  }, [id]);
  
  const loadTimesheet = async () => {
    try {
      setLoading(true);
      const data = await api.getTimesheetById(id);
      setFormData({
        date: data.date,
        task: data.task,
        hours: data.hours.toString(),
        remarks: data.remarks || '',
      });
    } catch (error) {
      console.error('Error loading timesheet:', error);
      toast.error('Failed to load timesheet');
      navigate('/timesheets');
    } finally {
      setLoading(false);
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate
    const validation = validateTimesheetForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setSubmitting(true);
    
    try {
      const data = {
        date: formData.date,
        task: formData.task,
        hours: parseFloat(formData.hours),
        remarks: formData.remarks || undefined,
      };
      
      if (isEditMode) {
        await api.updateTimesheet(id, data);
        toast.success('Timesheet updated successfully');
      } else {
        await api.createTimesheet(data);
        toast.success('Timesheet created successfully');
      }
      
      navigate('/timesheets');
    } catch (error) {
      console.error('Error saving timesheet:', error);
      toast.error(isEditMode ? 'Failed to update timesheet' : 'Failed to create timesheet');
    } finally {
      setSubmitting(false);
    }
  };
  
  const handleCancel = () => {
    navigate('/timesheets');
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          className="flex items-center gap-2 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Timesheets
        </Button>
        
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditMode ? 'Edit Timesheet Entry' : 'New Timesheet Entry'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditMode ? 'Update your timesheet entry' : 'Add a new timesheet entry'}
        </p>
      </div>
      
      {/* Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <DatePicker
            label="Date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            error={errors.date}
            max={format(new Date(), 'yyyy-MM-dd')}
            required
          />
          
          <Input
            label="Task"
            name="task"
            value={formData.task}
            onChange={handleChange}
            error={errors.task}
            placeholder="e.g., Frontend development - Dashboard"
            required
            helperText="Describe what you worked on"
          />
          
          <Input
            label="Hours"
            name="hours"
            type="number"
            step="0.25"
            min="0.25"
            max="24"
            value={formData.hours}
            onChange={handleChange}
            error={errors.hours}
            placeholder="e.g., 8"
            required
            helperText="Enter hours worked (0.25 - 24)"
          />
          
          <div>
            <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-1">
              Remarks
            </label>
            <textarea
              id="remarks"
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              rows={4}
              className={`
                w-full px-3 py-2 border rounded-lg shadow-sm
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                ${errors.remarks ? 'border-red-500' : 'border-gray-300'}
              `}
              placeholder="Any additional notes or comments..."
            />
            {errors.remarks && (
              <p className="mt-1 text-sm text-red-600">{errors.remarks}</p>
            )}
            <p className="mt-1 text-sm text-gray-500">Optional</p>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-4 pt-4">
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              className="flex-1"
            >
              {isEditMode ? 'Update Entry' : 'Create Entry'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={submitting}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default TimesheetForm;


