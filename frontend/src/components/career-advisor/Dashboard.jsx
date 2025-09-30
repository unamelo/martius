import React, { useState, useEffect } from 'react';
import { Loader2, PlusCircle, ListChecks, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/api';
import { Button } from '@/components/ui/button';

/**
 *  Dashboard component 
 */
export default function Dashboard  ({ onStartCheckin, setActiveSection }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    growthPlans: 0,
    daysActive: 0,
    completedItems: 0,
    totalItems: 0
  });
  const [recentPlans, setRecentPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch growth plans
      const growthPlansResponse = await api.get('/career/growth-plans');
      const growthPlans = growthPlansResponse.data || [];
      
      // Calculate stats
      let completedItems = 0;
      let totalItems = 0;

      // Count action items and completed items
      growthPlans.forEach(plan => {
        if (plan.action_items && Array.isArray(plan.action_items)) {
          totalItems += plan.action_items.length;
          completedItems += plan.action_items.filter(item => item.status === 'completed').length;
        }
      });

      // Calculate days active (from user creation date or first check-in)
      let daysActive = 1;
      if (user && user.created_at) {
        const creationDate = new Date(user.created_at);
        const today = new Date();
        const diffTime = Math.abs(today - creationDate);
        daysActive = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Convert to days
      }

      // Update stats
      setStats({
        growthPlans: growthPlans.length,
        daysActive,
        completedItems,
        totalItems
      });

      // Set recent plans (up to 3)
      setRecentPlans(growthPlans.slice(0, 3));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  const handleStartCheckin = () => {
    if (onStartCheckin) {
      onStartCheckin();
    }
  };

  const handleViewGrowthPlans = () => {
    // Navigate to the Growth Plans section
    if (setActiveSection) {
      setActiveSection('reports');
    }
  };


  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-2xl font-medium mb-2">Career Growth Advisor</h1>
        <p className="text-sm text-gray-600">Analyze your current path and get personalized guidance to reach your career goals</p>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          <span className="ml-2 text-gray-500">Loading your dashboard...</span>
        </div>
      ) : (
        <>
          {/* Stats in a simple clean row */}
          <div className="flex flex-wrap gap-y-4 border-b pb-6 mb-8">
            <div className="mr-10">
              <span className="text-xs text-gray-500 uppercase">Growth Plans</span>
              <div className="flex items-baseline">
                <span className="text-2xl font-medium mr-2">{stats.growthPlans}</span>
                <span className="text-xs text-gray-500">saved</span>
              </div>
            </div>
            <div className="mr-10">
              <span className="text-xs text-gray-500 uppercase">Days Active</span>
              <div className="flex items-baseline">
                <span className="text-2xl font-medium mr-2">{stats.daysActive}</span>
                <span className="text-xs text-gray-500">on platform</span>
              </div>
            </div>
            <div className="relative z-10">
              <span className="text-xs text-gray-500 uppercase">Action Items</span>
              <div className="flex items-baseline">
                <span className="text-2xl font-medium mr-2">{stats.completedItems}</span>
                <span className="text-xs text-gray-500">
                  completed {stats.totalItems > 0 ? `(${Math.round((stats.completedItems / stats.totalItems) * 100)}%)` : ''}
                </span>
              </div>
            </div>
          </div>
          
          {/* Recent growth plans */}
          <div className="mb-10">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-medium">Your Growth Plans</h2>
              {stats.growthPlans > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleViewGrowthPlans}
                  className="text-xs"
                >
                  View All
                </Button>
              )}
            </div>
            
            {recentPlans.length > 0 ? (
              <div className="space-y-3">
                {recentPlans.map((plan, index) => (
                  <div 
                    key={plan.id} 
                    className="bg-white rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={handleViewGrowthPlans}
                  >
                    <h3 className="font-medium text-sm mb-1">{plan.specific_goal || 'Career Growth Plan'}</h3>
                    <div className="flex justify-between mt-2">
                      <div className="flex items-center text-xs text-gray-500">
                        <Calendar size={12} className="mr-1" />
                        Created: {formatDate(plan.created_at)}
                      </div>
                      <div className="flex items-center text-xs text-gray-500">
                        <ListChecks size={12} className="mr-1" />
                        {plan.action_items?.filter(item => item.status === 'completed').length || 0}/{plan.action_items?.length || 0} items completed
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg p-6 text-center text-sm text-gray-500">
                You haven't created any growth plans yet. Complete a check-in to get started.
              </div>
            )}
          </div>
          

          <div className="bg-martius-50 border border-blue-100 rounded-lg p-5 flex justify-between items-center relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -left-5 top-0 h-16 w-16 rounded-full bg-[#FFF9E6] opacity-60"></div>
            <div className="absolute -right-2 -bottom-5 h-20 w-20 rounded-full bg-[#FFF9E6] opacity-60"></div>
            <div>
              <h3 className="text-sm font-medium text-martius-700 mb-1">Ready to start your career growth plan?</h3>
              <p className="text-xs text-martius-600">Complete a check-in to receive personalized guidance.</p>
            </div>
            <Button 
              onClick={handleStartCheckin}
              className="bg-martius-600 hover:bg-martius-700 text-white text-xs px-3 py-2 rounded"
              size="sm"
            >
              <PlusCircle size={16} className="mr-1.5" />
              New Check-in
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
