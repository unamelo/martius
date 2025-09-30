import React, { useState, useEffect } from 'react';
import { ChevronLeft, CheckCircle, Circle, Clock, Calendar, Edit, Trash2, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import api from '@/api';

/**
 * GrowthPlanView component displays a growth plan with action items and full advice.
 */
export default function GrowthPlanView ({ plan, onBack, onDelete }) {
  const [loading, setLoading] = useState(false);
  const [actionItems, setActionItems] = useState([]);
  const [newItemText, setNewItemText] = useState('');
  const [showAddItem, setShowAddItem] = useState(false);
  const [activeTab, setActiveTab] = useState('action-items');
  const [error, setError] = useState(null);
  
  useEffect(() => {
    // Fetch action items for this plan
    const fetchActionItems = async () => {
      if (!plan || !plan.id) return;
      
      setLoading(true);
      try {
        // If plan already has action_items, use those
        if (plan.action_items && Array.isArray(plan.action_items)) {
          setActionItems(plan.action_items);
        } else {
          // Otherwise fetch from API
          const response = await api.get(`/career/growth-plan/${plan.id}`);
          if (response.data && response.data.action_items) {
            setActionItems(response.data.action_items);
          }
        }
      } catch (err) {
        console.error('Error fetching action items:', err);
        setError('Failed to load action items. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchActionItems();
  }, [plan?.id]);
  
  const handleUpdateStatus = async (itemId, newStatus) => {
    setLoading(true);
    setError(null);
    
    try {
      // Get the current item
      const currentItem = actionItems.find(item => item.id === itemId);
      if (!currentItem) {
        throw new Error('Action item not found');
      }
      
      // Make API call to update status
      await api.put(`/career/action-items/${itemId}`, {
        advice_id: plan.id,
        description: currentItem.description,
        status: newStatus,
        due_date: currentItem.due_date || null // Ensure due_date is null if not set
      });
      
      // Update local state
      const updatedItems = actionItems.map(item => 
        item.id === itemId ? { ...item, status: newStatus } : item
      );
      
      setActionItems(updatedItems);
    } catch (err) {
      console.error('Error updating action item:', err);
      setError('Failed to update status. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddItem = async () => {
    if (!newItemText.trim() || !plan?.id) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Create a new action item via API
      const response = await api.post('/career/action-items', {
        advice_id: plan.id,
        description: newItemText.trim(),
        status: 'not_started',
        due_date: null
      });
      
      // Add the new item to local state
      setActionItems([...actionItems, response.data]);
      setNewItemText('');
      setShowAddItem(false);
    } catch (err) {
      console.error('Error adding action item:', err);
      setError('Failed to add new item. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSetDueDate = async (itemId, dateString) => {
    setLoading(true);
    setError(null);
    
    try {
      // Get the current item
      const currentItem = actionItems.find(item => item.id === itemId);
      if (!currentItem) {
        throw new Error('Action item not found');
      }
      
      // Format date for API - backend expects YYYY-MM-DD format or null
      // Keep it as string or null, don't create a Date object
      const dueDateValue = dateString || null;
      
      console.log('Updating due date:', {
        itemId,
        dueDateValue,
        currentDate: currentItem.due_date
      });
      
      // Make API call to update due date
      await api.put(`/career/action-items/${itemId}`, {
        advice_id: plan.id,
        description: currentItem.description,
        status: currentItem.status,
        due_date: dueDateValue
      });
      
      // Update local state
      const updatedItems = actionItems.map(item => 
        item.id === itemId ? { ...item, due_date: dueDateValue } : item
      );
      
      setActionItems(updatedItems);
    } catch (err) {
      console.error('Error setting due date:', err);
      setError('Failed to set due date. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this action item?')) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Delete the action item via API
      await api.delete(`/career/action-items/${itemId}`);
      
      // Remove the item from local state
      const updatedItems = actionItems.filter(item => item.id !== itemId);
      setActionItems(updatedItems);
    } catch (err) {
      console.error('Error deleting action item:', err);
      setError('Failed to delete item. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const calculateProgress = () => {
    if (actionItems.length === 0) return 0;
    
    const completedItems = actionItems.filter(item => item.status === 'completed').length;
    return Math.round((completedItems / actionItems.length) * 100);
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'No date set';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };
  
  // Group action items by status
  const groupedItems = {
    not_started: actionItems.filter(item => item.status === 'not_started'),
    in_progress: actionItems.filter(item => item.status === 'in_progress'),
    completed: actionItems.filter(item => item.status === 'completed')
  };
  
  const progress = calculateProgress();
  
  return (
    <div className="p-8 max-w-7xl mx-auto relative">
      {/* Decorative elements */}
      <div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-[#FFF9E6] opacity-30 pointer-events-none"></div>
      <div className="absolute right-20 top-40 h-24 w-24 rounded-full bg-[#FFF9E6] opacity-20 pointer-events-none"></div>
      <div className="absolute left-1/3 bottom-20 h-40 w-40 rounded-full bg-[#FFF9E6] opacity-15 pointer-events-none"></div>
      
      <div className="flex justify-between items-center relative z-10">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            onClick={onBack} 
            className="mr-2"
            size="sm"
          >
            <ChevronLeft size={16} />
          </Button>
          <h1 className="text-2xl font-medium mb-2">Growth Plan</h1>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onDelete(plan)}
            disabled={loading}
          >
            <Trash2 size={16} className="mr-1.5" /> Delete Plan
          </Button>
        </div>
      </div>
      
      {error && (
        <Alert variant="destructive" className="mt-4 mb-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8 mt-6 relative z-10 border border-[#FFF9E6]/50">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm text-gray-500 font-medium">Created: {formatDate(plan.created_at)}</p>
            </div>
            <div className="flex items-center">
              <span className="text-sm font-medium mr-2">Progress:</span>
              <Progress value={progress} className="w-32 h-2" />
              <span className="ml-2 text-sm font-medium">{progress}%</span>
            </div>
          </div>

          {/* Horizontal layout for checkin questions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-t pt-6">
            <div className="bg-[#FFF9E6]/30 p-4 rounded-lg transition-all hover:shadow-md">
              <h3 className="text-sm font-medium mb-3 text-gray-700 border-b border-[#FFF9E6] pb-2">Your Situation</h3>
              <p className="text-sm text-gray-700">{plan.current_situation}</p>
            </div>
            
            <div className="bg-[#FFF9E6]/30 p-4 rounded-lg transition-all hover:shadow-md">
              <h3 className="text-sm font-medium mb-3 text-gray-700 border-b border-[#FFF9E6] pb-2">Your Goal</h3>
              <p className="text-sm text-gray-700">{plan.specific_goal}</p>
            </div>
            
            <div className="bg-[#FFF9E6]/30 p-4 rounded-lg transition-all hover:shadow-md">
              <h3 className="text-sm font-medium mb-3 text-gray-700 border-b border-[#FFF9E6] pb-2">Advice Requested</h3>
              <p className="text-sm text-gray-700">{plan.advice_request}</p>
            </div>
          </div>
          
          {/* Tabs for Action Items and Full Advice */}
          <Tabs defaultValue="action-items" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="action-items">Action Items</TabsTrigger>
              <TabsTrigger value="full-advice">Full Advice</TabsTrigger>
            </TabsList>
            
            <TabsContent value="action-items" className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium text-gray-800">
                  Growth Plan Action Items
                </h2>
                <Button 
                  size="sm" 
                  className="bg-martius hover:bg-martius-200 text-gray-800"
                  onClick={() => setShowAddItem(true)}
                  disabled={showAddItem || loading}
                >
                  <Plus size={16} className="mr-1.5" /> Add Item
                </Button>
              </div>
              
              {/* Add new item form */}
              {showAddItem && (
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="text-sm font-medium mb-2">Add New Action Item</h3>
                  <div className="flex">
                    <input 
                      type="text" 
                      value={newItemText}
                      onChange={(e) => setNewItemText(e.target.value)}
                      placeholder="Enter a new action item..."
                      className="flex-1 border rounded-l-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-martius"
                    />
                    <Button 
                      onClick={handleAddItem}
                      className="bg-martius hover:bg-martius-200 rounded-l-none text-gray-800"
                      disabled={!newItemText.trim() || loading}
                    >
                      {loading ? (
                        <Loader2 size={16} className="animate-spin mr-1.5" />
                      ) : (
                        <Plus size={16} className="mr-1.5" />
                      )}
                      Add
                    </Button>
                  </div>
                  <div className="flex justify-end mt-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => {
                        setShowAddItem(false);
                        setNewItemText('');
                      }}
                      disabled={loading}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
              
              {loading && actionItems.length === 0 ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
                  <span className="ml-3 text-gray-500">Loading action items...</span>
                </div>
              ) : (
                <div className="bg-white rounded-lg">
                  {/* Not Started Items */}
                  {groupedItems.not_started.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-sm font-medium mb-4 flex items-center">
                        <Circle size={16} className="mr-2 text-gray-400" />
                        Not Started ({groupedItems.not_started.length})
                      </h3>
                      <div className="space-y-2">
                        {groupedItems.not_started.map(item => (
                          <ActionItem 
                            key={item.id}
                            item={item}
                            planId={plan.id}
                            onStatusChange={handleUpdateStatus}
                            onSetDueDate={handleSetDueDate}
                            onDelete={handleDeleteItem}
                            formatDate={formatDate}
                            disabled={loading}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* In Progress Items */}
                  {groupedItems.in_progress.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-sm font-medium mb-4 flex items-center">
                        <Clock size={16} className="mr-2 text-blue-500" />
                        In Progress ({groupedItems.in_progress.length})
                      </h3>
                      <div className="space-y-2">
                        {groupedItems.in_progress.map(item => (
                          <ActionItem 
                            key={item.id}
                            item={item}
                            planId={plan.id}
                            onStatusChange={handleUpdateStatus}
                            onSetDueDate={handleSetDueDate}
                            onDelete={handleDeleteItem}
                            formatDate={formatDate}
                            disabled={loading}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Completed Items */}
                  {groupedItems.completed.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium mb-4 flex items-center">
                        <CheckCircle size={16} className="mr-2 text-green-500" />
                        Completed ({groupedItems.completed.length})
                      </h3>
                      <div className="space-y-2">
                        {groupedItems.completed.map(item => (
                          <ActionItem 
                            key={item.id}
                            item={item}
                            planId={plan.id}
                            onStatusChange={handleUpdateStatus}
                            onSetDueDate={handleSetDueDate}
                            onDelete={handleDeleteItem}
                            formatDate={formatDate}
                            disabled={loading}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {actionItems.length === 0 && !loading && (
                    <div className="text-center py-8 text-gray-500">
                      <AlertCircle size={32} className="mx-auto mb-2 opacity-40" />
                      <p>No action items found.</p>
                      <p className="text-sm mt-1">Add some using the button above.</p>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="full-advice">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 prose prose-sm max-w-none ai-response-markdown">
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]} 
                  rehypePlugins={[rehypeRaw, rehypeSanitize]}
                >
                  {plan.advice}
                </ReactMarkdown>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

// Action Item Component
const ActionItem = ({ item, planId, onStatusChange, onSetDueDate, onDelete, formatDate, disabled }) => {
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [tempDate, setTempDate] = useState(item.due_date || '');
  
  const handleDateChange = (e) => {
    setTempDate(e.target.value);
  };
  
  const handleDateSubmit = () => {
    onSetDueDate(item.id, tempDate);
    setIsEditingDate(false);
  };
  
  const statusStyles = {
    not_started: 'bg-white',
    in_progress: 'bg-blue-50 border-blue-100',
    completed: 'bg-green-50 border-green-100 line-through opacity-75'
  };
  
  const isDueDatePassed = () => {
    if (!item.due_date) return false;
    const dueDate = new Date(item.due_date);
    const today = new Date();
    return dueDate < today && item.status !== 'completed';
  };
  
  return (
    <div className={`flex items-start p-3 border rounded-lg ${statusStyles[item.status]}`}>
      <div className="mt-1 mr-3 flex-shrink-0">
        {item.status === 'completed' ? (
          <button
            onClick={() => onStatusChange(item.id, 'not_started')}
            className="text-green-500 hover:text-green-600"
            disabled={disabled}
          >
            <CheckCircle size={18} />
          </button>
        ) : item.status === 'in_progress' ? (
          <button
            onClick={() => onStatusChange(item.id, 'completed')}
            className="text-blue-500 hover:text-blue-600"
            disabled={disabled}
          >
            <Clock size={18} />
          </button>
        ) : (
          <button
            onClick={() => onStatusChange(item.id, 'in_progress')}
            className="text-gray-400 hover:text-gray-500"
            disabled={disabled}
          >
            <Circle size={18} />
          </button>
        )}
      </div>
      
      <div className="flex-1">
        <p className={`text-sm ${item.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-700'}`}>
          {item.description}
        </p>
        
        <div className="flex items-center mt-2 text-xs text-gray-500">
          <div className="flex items-center">
            <Calendar size={12} className="mr-1" />
            {isEditingDate ? (
              <div className="flex items-center">
                <input
                  type="date"
                  value={tempDate}
                  onChange={handleDateChange}
                  className="border rounded py-0.5 px-1 text-xs w-32"
                  disabled={disabled}
                />
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="h-6 ml-1 text-xs"
                  onClick={handleDateSubmit}
                  disabled={disabled}
                >
                  Save
                </Button>
              </div>
            ) : (
              <span 
                className={`cursor-pointer ${isDueDatePassed() ? 'text-red-500 font-medium' : ''}`}
                onClick={() => !disabled && setIsEditingDate(true)}
              >
                {item.due_date ? formatDate(item.due_date) : 'Set date'}
                {isDueDatePassed() && ' (Overdue)'}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex space-x-1 ml-2">
        <Popover>
          <PopoverTrigger>
            <div>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" disabled={disabled}>
                <Edit size={14} />
              </Button>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-3" align="end">
            <div className="space-y-2">
              <div className="font-medium text-sm">Change Status</div>
              <div className="grid grid-cols-1 gap-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="justify-start"
                  onClick={() => onStatusChange(item.id, 'not_started')}
                  disabled={disabled}
                >
                  <Circle size={14} className="mr-2" /> Not Started
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="justify-start"
                  onClick={() => onStatusChange(item.id, 'in_progress')}
                  disabled={disabled}
                >
                  <Clock size={14} className="mr-2" /> In Progress
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="justify-start"
                  onClick={() => onStatusChange(item.id, 'completed')}
                  disabled={disabled}
                >
                  <CheckCircle size={14} className="mr-2" /> Completed
                </Button>
              </div>
              <hr />
              <div className="font-medium text-sm">Due Date</div>
              <input
                type="date"
                value={item.due_date || ''}
                onChange={(e) => onSetDueDate(item.id, e.target.value)}
                className="border rounded w-full py-1 px-2 text-sm"
                disabled={disabled}
              />
              <hr />
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full justify-center text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => onDelete(item.id)}
                disabled={disabled}
              >
                <Trash2 size={14} className="mr-2" /> Delete Item
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

