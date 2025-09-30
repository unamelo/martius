import React, { useState } from 'react';
import { ChevronLeft, Save, Share, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import SaveToGrowthPlan from './SaveToGrowthPlan';
import api from '@/api';

/**
 * DraftView component to display a draft response
 */
export default function DraftView ({ draft, onBack, onDelete, onSave }) {
  const [loading, setLoading] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const handleSaveClick = () => {
    setShowSaveDialog(true);
  };
  
  const handleSaveDialogClose = () => {
    setShowSaveDialog(false);
  };
  
  const handleSaveSuccess = async () => {
    setShowSaveDialog(false);
    
    try {
      // Call the parent onSave function which will navigate to growth plans
      if (onSave) {
        await onSave(draft);
      }
    } catch (err) {
      console.error('Error in save success handler:', err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this draft?')) return;
    
    setLoading(true);
    try {
      await onDelete(draft);
      // onBack will be called by the parent component
    } catch (err) {
      console.error('Error deleting draft:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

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
          <h1 className="text-2xl font-medium mb-2">Draft Response</h1>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={handleDelete}
            disabled={loading}
          >
            <Trash2 size={16} className="mr-1.5" /> Delete
          </Button>
          
          <Button 
            size="sm" 
            className="bg-martius hover:bg-martius-200 text-gray-800"
            onClick={handleSaveClick}
            disabled={loading}
          >
            <Save size={16} className="mr-1.5" /> Save to Growth Plans
          </Button>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8 mt-6 relative z-10 border border-[#FFF9E6]/50">
        <div className="p-8">
          <div className="mb-6">
            <p className="text-sm text-gray-500 font-medium">Created: {formatDate(draft.created_at)}</p>
          </div>

          {/* Horizontal layout for checkin questions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 border-t pt-6">
            <div className="bg-[#FFF9E6]/30 p-4 rounded-lg transition-all hover:shadow-md">
              <h3 className="text-sm font-medium mb-3 text-gray-700 border-b border-[#FFF9E6] pb-2">Your Situation</h3>
              <p className="text-sm text-gray-700">{draft.current_situation}</p>
            </div>
            
            <div className="bg-[#FFF9E6]/30 p-4 rounded-lg transition-all hover:shadow-md">
              <h3 className="text-sm font-medium mb-3 text-gray-700 border-b border-[#FFF9E6] pb-2">Your Goal</h3>
              <p className="text-sm text-gray-700">{draft.specific_goal}</p>
            </div>
            
            <div className="bg-[#FFF9E6]/30 p-4 rounded-lg transition-all hover:shadow-md">
              <h3 className="text-sm font-medium mb-3 text-gray-700 border-b border-[#FFF9E6] pb-2">Advice Requested</h3>
              <p className="text-sm text-gray-700">{draft.advice_request}</p>
            </div>
          </div>
          
          {/* Improved AI response section */}
          <div className="border-t pt-6 mt-6 relative">
            {/* Small decorative circle */}
            <div className="absolute right-0 top-6 h-16 w-16 rounded-full bg-[#FFF9E6] opacity-20 pointer-events-none"></div>
            
            <h2 className="text-lg font-medium mb-6 text-gray-800 flex items-center">
              <span className="inline-block h-4 w-4 rounded-full bg-martius mr-2"></span>
              AI Generated Advice
            </h2>
            
            <div className="prose prose-sm max-w-none bg-white p-6 rounded-lg shadow-sm border border-gray-100 ai-response-markdown">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]} 
                rehypePlugins={[rehypeRaw, rehypeSanitize]}
              >
                {draft.advice}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
      
      {/* Save to Growth Plan Dialog */}
      <SaveToGrowthPlan 
        draft={draft}
        isOpen={showSaveDialog}
        onClose={handleSaveDialogClose}
        onSuccess={handleSaveSuccess}
      />
    </div>
  );
};
