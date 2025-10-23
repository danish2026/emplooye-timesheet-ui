import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, TrendingUp, Calendar, Plus } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { api } from '../services/apiClient';
import { formatHours } from '../utils/formatters';
import Button from '../components/Button';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    recentEntries: [],
  });
  
  useEffect(() => {
    loadDashboardData();
  }, []);
  
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const today = new Date();
      const weekStart = format(startOfWeek(today), 'yyyy-MM-dd');
      const weekEnd = format(endOfWeek(today), 'yyyy-MM-dd');
      const monthStart = format(startOfMonth(today), 'yyyy-MM-dd');
      const monthEnd = format(endOfMonth(today), 'yyyy-MM-dd');
      const todayStr = format(today, 'yyyy-MM-dd');
      
      // Fetch timesheets for the month
      const timesheets = await api.getTimesheets({ from: monthStart, to: monthEnd });
      
      // Calculate stats
      const todayHours = timesheets
        .filter(t => t.date === todayStr)
        .reduce((sum, t) => sum + parseFloat(t.hours), 0);
      
      const weekHours = timesheets
        .filter(t => t.date >= weekStart && t.date <= weekEnd)
        .reduce((sum, t) => sum + parseFloat(t.hours), 0);
      
      const monthHours = timesheets
        .reduce((sum, t) => sum + parseFloat(t.hours), 0);
      
      // Get recent entries (last 5)
      const recent = timesheets.slice(0, 5);
      
      setStats({
        today: todayHours,
        thisWeek: weekHours,
        thisMonth: monthHours,
        recentEntries: recent,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of your timesheet entries</p>
        </div>
        <Button
          onClick={() => navigate('/timesheets/new')}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Entry
        </Button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Today</p>
              <p className="text-3xl font-bold text-blue-900 mt-2">
                {formatHours(stats.today)}h
              </p>
            </div>
            <div className="p-3 bg-blue-500 rounded-full">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">This Week</p>
              <p className="text-3xl font-bold text-green-900 mt-2">
                {formatHours(stats.thisWeek)}h
              </p>
            </div>
            <div className="p-3 bg-green-500 rounded-full">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">This Month</p>
              <p className="text-3xl font-bold text-purple-900 mt-2">
                {formatHours(stats.thisMonth)}h
              </p>
            </div>
            <div className="p-3 bg-purple-500 rounded-full">
              <Calendar className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Recent Entries */}
      <Card title="Recent Entries">
        {stats.recentEntries.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No entries yet</p>
            <Button
              onClick={() => navigate('/timesheets/new')}
              variant="primary"
              className="mt-4"
            >
              Add Your First Entry
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {stats.recentEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => navigate(`/timesheets/${entry.id}/edit`)}
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{entry.task}</p>
                  <p className="text-sm text-gray-600 mt-1">{entry.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary-600">{formatHours(entry.hours)}h</p>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {stats.recentEntries.length > 0 && (
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() => navigate('/timesheets')}
              className="w-full"
            >
              View All Entries
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;

