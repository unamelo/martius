import React, { useState } from 'react';
import { 
  Save, 
  X, 
  Plus 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import api from '@/api';

/**
 * Dialog component when clicking on "Save to Growth Plans" button
 */
export default function SaveToGrowthPlan ({ draft, onSuccess, onClose, isOpen }) {
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [showAddItem, setShowAddItem] = useState(false);
  
  // Extract action items from the AI advice
  React.useEffect(() => {
    if (draft && isOpen) {
      const extractActionItems = (advice) => {
        // Look specifically for items labeled as "Action item X:" format
        const actionItemPattern = /(?:^|\n)-\s+\*\*Action item \d+\*\*:\s+(.*?)(?=\n-|\n##|$)/gs;
        let matches = Array.from(advice.matchAll(actionItemPattern));
        
        if (matches.length > 0) {
          return matches.map(match => {
            let item = match[1].trim();
            // Clean up markdown formatting
            item = item.replace(/\*\*/g, ''); // Remove bold
            item = item.replace(/\*([^*]+)\*/g, '$1'); // Remove italics
            return {
              id: `temp-${Math.random().toString(36).substr(2, 9)}`,
              description: item,
              status: 'not_started'
            };
          });
        }
        
        // Fallback to a more general pattern if specific format isn't found
        const sectionPattern = /## 3\. Specific Action Items([\s\S]*?)(?=## 4\.|$)/i;
        const sectionMatch = advice.match(sectionPattern);
        
        if (!sectionMatch) return [];
        
        const sectionText = sectionMatch[1].trim();
        const bulletRegex = /(?:^|\n)-\s+(.*?)(?=\n-|\n##|$)/gs;
        const generalMatches = Array.from(sectionText.matchAll(bulletRegex));
        
        return generalMatches.map(match => {
          let item = match[1].trim();
          item = item.replace(/\*\*/g, '');
          item = item.replace(/\*([^*]+)\*/g, '$1');
          return {
            id: `temp-${Math.random().toString(36).substr(2, 9)}`,
            description: item,
            status: 'not_started'
          };
        });
      };
      
      setActionItems(extractActionItems(draft.advice));
    }
  }, [draft, isOpen]);
  
  const handleAddItem = () => {
    if (!newItemText.trim()) return;
    
    setActionItems([
      ...actionItems,
      {
        id: `temp-${Math.random().toString(36).substr(2, 9)}`,
        description: newItemText.trim(),
        status: 'not_started'
      }
    ]);
    
    setNewItemText('');
    setShowAddItem(false);
  };
  
  const handleRemoveItem = (itemId) => {
    setActionItems(actionItems.filter(item => item.id !== itemId));
  };
  
  const handleSaveGrowthPlan = async () => {
    setLoading(true);
    
    try {
      // 1. First, mark the advice as saved
      await api.post('/career/save-advice', { adviceId: draft.id });
      
      // 2. Create action items (if any)
      for (const item of actionItems) {
        await api.post('/career/action-items', {
          advice_id: draft.id,
          description: item.description,
          status: item.status || 'not_started'
        });
      }
      
      onSuccess();
    } catch (error) {
      console.error('Error saving growth plan:', error);
      // Show an error message to the user
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save to Growth Plans</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-gray-600 mb-4">
            Save this advice as a growth plan with actionable steps to track your progress.
          </p>
          
          <h3 className="text-sm font-medium mb-2">Action Items</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto mb-4">
            {actionItems.length === 0 ? (
              <p className="text-sm text-gray-500 italic">No action items extracted. Add some manually.</p>
            ) : (
              actionItems.map(item => (
                <div key={item.id} className="flex items-start gap-2 bg-gray-50 p-3 rounded-md">
                  <div className="flex-1">
                    <p className="text-sm">{item.description}</p>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleRemoveItem(item.id)}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {showAddItem ? (
            <div className="bg-gray-50 p-3 rounded-md mb-4">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="Enter a new action item..."
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-martius"
              />
              <div className="flex justify-end mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-sm mr-2"
                  onClick={() => {
                    setShowAddItem(false);
                    setNewItemText('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="text-sm bg-martius hover:bg-martius-200 text-gray-800"
                  onClick={handleAddItem}
                  disabled={!newItemText.trim()}
                >
                  Add
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full flex items-center justify-center mb-4"
              onClick={() => setShowAddItem(true)}
            >
              <Plus size={14} className="mr-1" /> Add Action Item
            </Button>
          )}
        </div>
        
        <DialogFooter className="sm:justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            className="bg-martius hover:bg-martius-200 text-gray-800"
            onClick={handleSaveGrowthPlan}
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center">
                <span className="animate-spin h-4 w-4 mr-2 border-b-2 border-gray-800 rounded-full"></span>
                Saving...
              </span>
            ) : (
              <span className="flex items-center">
                <Save size={14} className="mr-1" />
                Save to Growth Plans
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

