import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  ChevronRight, 
  Clock, 
  Search, 
  BarChart,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import GrowthPlanView from './GrowthPlanView';
import api from '@/api';

/**
 * Growth Plan List component
 */
export default function GrowthPlanList ({ advice }) {
  const [growthPlans, setGrowthPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [actionItemCounts, setActionItemCounts] = useState({
    total: 0,
    completed: 0
  });
  
  useEffect(() => {
    fetchGrowthPlans();
  }, []);
  
  // If advice comes in as a prop, select it automatically
  useEffect(() => {
    if (advice) {
      setSelectedPlan(advice);
    }
  }, [advice]);
  
  const fetchGrowthPlans = async () => {
    setLoading(true);
    try {
      const response = await api.get('/career/growth-plans');
      setGrowthPlans(response.data || []);
      
      // Calculate action item counts
      let totalItems = 0;
      let completedItems = 0;
      
      response.data.forEach(plan => {
        if (plan.action_items && Array.isArray(plan.action_items)) {
          totalItems += plan.action_items.length;
          completedItems += plan.action_items.filter(item => item.status === 'completed').length;
        }
      });
      
      setActionItemCounts({
        total: totalItems,
        completed: completedItems
      });
    } catch (err) {
      console.error('Error fetching growth plans:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
  };
  
  const handleBackToList = () => {
    setSelectedPlan(null);
    // Refresh the list when returning
    fetchGrowthPlans();
  };
  
  const handleDeletePlan = async (plan) => {
    if (!confirm('Are you sure you want to delete this growth plan? This action cannot be undone.')) {
      return;
    }
    
    setLoading(true);
    try {
      await api.delete(`/career/growth-plan/${plan.id}`);
      await fetchGrowthPlans();
      setSelectedPlan(null);
    } catch (err) {
      console.error('Error deleting growth plan:', err);
    } finally {
      setLoading(false);
    }
  };
  
  // Filter plans based on search query
  const filteredPlans = growthPlans.filter(plan => {
    const searchLower = searchQuery.toLowerCase();
    return (
      plan.specific_goal.toLowerCase().includes(searchLower) ||
      plan.current_situation.toLowerCase().includes(searchLower) ||
      plan.advice_request.toLowerCase().includes(searchLower)
    );
  });
  
  // If a plan is selected, show the detailed view
  if (selectedPlan) {
    return (
      <GrowthPlanView 
        plan={selectedPlan} 
        onBack={handleBackToList} 
        onDelete={handleDeletePlan} 
      />
    );
  }
  
  // Calculate progress for each plan
  const plansWithProgress = filteredPlans.map(plan => {
    let completedCount = 0;
    let totalCount = 0;
    
    if (plan.action_items && Array.isArray(plan.action_items)) {
      totalCount = plan.action_items.length;
      completedCount = plan.action_items.filter(item => item.status === 'completed').length;
    }
    
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    
    return {
      ...plan,
      progress: progressPercent,
      actionItemCount: totalCount,
      completedItemCount: completedCount
    };
  });
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };
  
  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Decorative elements */}
      <div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-[#FFF9E6] opacity-30 pointer-events-none"></div>
      <div className="absolute right-20 top-40 h-24 w-24 rounded-full bg-[#FFF9E6] opacity-20 pointer-events-none"></div>
      
      <h1 className="text-2xl font-medium mb-6">Growth Plans</h1>
      
      {/* Search and stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
        <div className="lg:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input 
              type="text" 
              placeholder="Search growth plans..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-2"
            />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-4 border border-[#FFF9E6]/50">
          <div className="flex items-center">
            <BarChart size={18} className="text-blue-500 mr-2" />
            <div>
              <div className="text-sm text-gray-500">Total Plans</div>
              <div className="text-xl font-medium">{growthPlans.length}</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-4 border border-[#FFF9E6]/50">
          <div className="flex items-center">
            <CheckCircle size={18} className="text-green-500 mr-2" />
            <div>
              <div className="text-sm text-gray-500">Action Items Completed</div>
              <div className="text-xl font-medium">
                {actionItemCounts.completed}/{actionItemCounts.total}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Growth Plans List */}
      <div className="bg-white rounded-lg shadow-lg border border-[#FFF9E6]/50 overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-lg font-medium">Your Growth Plans</h2>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading growth plans...</p>
          </div>
        ) : plansWithProgress.length > 0 ? (
          <div className="divide-y">
            {plansWithProgress.map(plan => (
              <div 
                key={plan.id} 
                className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => handleSelectPlan(plan)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium mb-2 text-gray-800">{plan.specific_goal}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{plan.current_situation}</p>
                    
                    <div className="flex flex-wrap gap-4 mt-3">
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar size={14} className="mr-1.5" />
                        Created: {formatDate(plan.created_at)}
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-500">
                        <CheckCircle size={14} className="mr-1.5 text-green-500" />
                        {plan.completedItemCount}/{plan.actionItemCount} completed
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end ml-4">
                    <div className="flex items-center mb-2">
                      <span className="text-sm font-medium mr-2">Progress:</span>
                      <span className="text-sm">{plan.progress}%</span>
                    </div>
                    <Progress value={plan.progress} className="w-24 h-2 mb-3" />
                    <ChevronRight size={18} className="text-gray-400" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : searchQuery ? (
          <div className="p-8 text-center">
            <AlertCircle size={32} className="mx-auto mb-2 text-gray-400" />
            <p className="text-gray-500">No growth plans found matching "{searchQuery}"</p>
            <Button 
              variant="ghost" 
              size="sm" 
              className="mt-4"
              onClick={() => setSearchQuery('')}
            >
              Clear search
            </Button>
          </div>
        ) : (
          <div className="p-8 text-center">
            <AlertCircle size={32} className="mx-auto mb-2 text-gray-400" />
            <p className="text-gray-500">You don't have any growth plans yet.</p>
            <p className="text-sm text-gray-500 mt-1">Create a career check-in and save the advice to start a growth plan.</p>
          </div>
        )}
      </div>
    </div>
  );
};

