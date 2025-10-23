import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Download, BarChart3, Search } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { api } from '../services/apiClient';
import { formatDate, formatHours, exportToCSV } from '../utils/formatters';
import Button from '../components/Button';
import Input from '../components/Input';
import DatePicker from '../components/DatePicker';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TimesheetsList = () => {
  const navigate = useNavigate();
  
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, timesheet: null });
  const [chartModal, setChartModal] = useState(false);
  
  // Filters
  const [filters, setFilters] = useState({
    from: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd'),
    search: '',
  });
  
  useEffect(() => {
    loadTimesheets();
  }, []);
  
  // Keyboard shortcut: 'n' for new entry
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Only trigger if not in an input field
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
          navigate('/timesheets/new');
        }
      }
    };
    
    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [navigate]);
  
  const loadTimesheets = async () => {
    try {
      setLoading(true);
      const data = await api.getTimesheets(filters);
      setTimesheets(data);
    } catch (error) {
      console.error('Error loading timesheets:', error);
      toast.error('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  };
  
  // Debounce timer ref for search
  const searchTimeoutRef = useRef(null);
  
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };
  
  // Auto-search effect for search field
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Only auto-search if search field has a value or was cleared
    if (filters.search !== undefined) {
      searchTimeoutRef.current = setTimeout(() => {
        loadTimesheets();
      }, 300);
    }
    
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [filters.search]);
  
  const handleApplyFilters = () => {
    loadTimesheets();
  };
  
  const handleEdit = (timesheet) => {
    navigate(`/timesheets/${timesheet.id}/edit`);
  };
  
  const handleDeleteClick = (timesheet) => {
    setDeleteModal({ isOpen: true, timesheet });
  };
  
  const handleDeleteConfirm = async () => {
    try {
      await api.deleteTimesheet(deleteModal.timesheet.id);
      toast.success('Entry deleted successfully');
      setDeleteModal({ isOpen: false, timesheet: null });
      loadTimesheets();
    } catch (error) {
      console.error('Error deleting timesheet:', error);
      toast.error('Failed to delete entry');
    }
  };
  
  const handleExportCSV = () => {
    const filename = `timesheets_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    exportToCSV(timesheets, filename);
    toast.success('CSV exported successfully');
  };
  
  const totalHours = timesheets.reduce((sum, t) => sum + parseFloat(t.hours), 0);
  
  // Prepare chart data (group by date)
  const chartData = timesheets.reduce((acc, t) => {
    const existing = acc.find(item => item.date === t.date);
    if (existing) {
      existing.hours += parseFloat(t.hours);
    } else {
      acc.push({ date: t.date, hours: parseFloat(t.hours) });
    }
    return acc;
  }, []).sort((a, b) => new Date(a.date) - new Date(b.date));
  
  const columns = [
    {
      header: 'Date',
      accessor: 'date',
      cell: (row) => <span className="text-sm text-gray-900">{formatDate(row.date)}</span>,
    },
    {
      header: 'Task',
      accessor: 'task',
      cell: (row) => (
        <div className="max-w-md">
          <p className="text-sm text-gray-900 truncate">{row.task}</p>
        </div>
      ),
    },
    {
      header: 'Hours',
      accessor: 'hours',
      cell: (row) => (
        <span className="text-sm font-semibold text-primary-600">
          {formatHours(row.hours)}h
        </span>
      ),
    },
    {
      header: 'Remarks',
      accessor: 'remarks',
      cell: (row) => (
        <span className="text-sm text-gray-600 truncate max-w-xs block">
          {row.remarks || '-'}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'id',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(row);
            }}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            aria-label="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteClick(row);
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            aria-label="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Timesheets</h1>
          <p className="text-gray-600 mt-1">Manage your timesheet entries</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setChartModal(true)}
            className="flex items-center gap-2"
          >
            <BarChart3 className="w-5 h-5" />
            <span className="hidden sm:inline">Chart</span>
          </Button>
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="flex items-center gap-2"
            disabled={timesheets.length === 0}
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button
            onClick={() => navigate('/timesheets/new')}
            className="flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">New Entry</span>
          </Button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <DatePicker
            label="From Date"
            value={filters.from}
            onChange={(e) => handleFilterChange('from', e.target.value)}
          />
          <DatePicker
            label="To Date"
            value={filters.to}
            onChange={(e) => handleFilterChange('to', e.target.value)}
          />
          <Input
            label="Search Task"
            placeholder="Search by task or remarks... (auto-search)"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <div className="flex items-end">
            <Button onClick={handleApplyFilters} className="w-full flex items-center justify-center gap-2">
              <Search className="w-4 h-4" />
              Apply Date Filters
            </Button>
          </div>
        </div>
      </div>
      
      {/* Total Hours */}
      <div className="bg-primary-50 border border-primary-200 p-4 rounded-lg">
        <p className="text-sm text-primary-700">
          Total Hours: <span className="font-bold text-lg">{formatHours(totalHours)}h</span>
          <span className="ml-4 text-primary-600">
            ({timesheets.length} {timesheets.length === 1 ? 'entry' : 'entries'})
          </span>
        </p>
      </div>
      
      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : (
        <Table
          columns={columns}
          data={timesheets}
          emptyMessage="No timesheet entries found. Try adjusting your filters or add a new entry."
        />
      )}
      
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, timesheet: null })}
        title="Delete Timesheet Entry"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeleteModal({ isOpen: false, timesheet: null })}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-gray-700">
          Are you sure you want to delete this timesheet entry?
        </p>
        {deleteModal.timesheet && (
          <div className="mt-4 p-4 bg-gray-50 rounded">
            <p className="text-sm text-gray-600">
              <strong>Task:</strong> {deleteModal.timesheet.task}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Date:</strong> {formatDate(deleteModal.timesheet.date)}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Hours:</strong> {formatHours(deleteModal.timesheet.hours)}h
            </p>
          </div>
        )}
      </Modal>
      
      {/* Chart Modal */}
      <Modal
        isOpen={chartModal}
        onClose={() => setChartModal(false)}
        title="Hours Per Day"
        size="xl"
      >
        {chartData.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No data to display</p>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="hours" fill="#0ea5e9" name="Hours" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Modal>
      
      {/* Keyboard shortcut hint */}
      <div className="text-center text-sm text-gray-500">
        Press <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded">n</kbd> to add a new entry
      </div>
    </div>
  );
};

export default TimesheetsList;


