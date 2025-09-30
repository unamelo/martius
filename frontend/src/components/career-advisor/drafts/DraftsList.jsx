import React, { useState, useEffect } from 'react';
import { Clock, Save, Trash2, Eye, FileCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import api from '@/api';

/**
 * DraftsList component to display a list of draft responses
 */
export default function DraftsList ({ onViewDraft, setActiveSection }) {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDrafts();
  }, [user]);

  const fetchDrafts = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      // Get all check-ins that don't have associated growth plans
      const response = await api.get('/career/drafts');
      setDrafts(response.data);
    } catch (err) {
      console.error('Error fetching drafts:', err);
      setError('Failed to load draft responses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToGrowthPlans = async (draft) => {
    try {
      await api.post('/career/save-advice', { adviceId: draft.id });
      // Remove from drafts list after saving
      setDrafts(drafts.filter(d => d.id !== draft.id));
    } catch (err) {
      console.error('Error saving to growth plans:', err);
      alert('Failed to save to growth plans. Please try again.');
    }
  };

  const handleDeleteDraft = async (draft) => {
    if (!confirm('Are you sure you want to delete this draft?')) return;
    
    try {
      await api.delete(`/career/draft/${draft.id}`);
      // Remove from drafts list
      setDrafts(drafts.filter(d => d.id !== draft.id));
    } catch (err) {
      console.error('Error deleting draft:', err);
      alert('Failed to delete draft. Please try again.');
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

  const getPreviewText = (text, maxLength = 150) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-medium mb-2">Draft Responses</h1>
        <Button 
          onClick={() => setActiveSection('checkin')} 
          className="bg-martius hover:bg-martius-200 text-gray-800"
        >
          <Clock size={16} className="mr-2" />
          New Check-in
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading drafts...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-red-500">{error}</p>
          <Button 
            variant="outline" 
            onClick={fetchDrafts} 
            className="mt-4"
          >
            Try Again
          </Button>
        </div>
      ) : drafts.length === 0 ? (
        <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm">
          <FileCheck size={48} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-medium mb-2">No Draft Responses</h2>
          <p className="text-gray-500 mb-6">
            You don't have any unsaved career advice responses yet.
          </p>
          <Button 
            onClick={() => setActiveSection('checkin')} 
            className="bg-martius hover:bg-martius-200 text-gray-800"
          >
            Start a Check-in
          </Button>
        </div>
      ) : (
        <ScrollArea className="h-[calc(100vh-180px)]">
          <div className="space-y-4">
            {drafts.map((draft) => (
              <Card key={draft.id} className="bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex justify-between">
                    <div>
                      <CardTitle className="text-base">
                        {draft.current_situation?.substring(0, 50) || "Career Check-in"}
                      </CardTitle>
                      <CardDescription>
                        Created: {formatDate(draft.created_at)}
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      Draft
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-sm text-gray-600">
                    {getPreviewText(draft.advice)}
                  </p>
                </CardContent>
                
                <CardFooter className="flex justify-between pt-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDeleteDraft(draft)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 size={14} className="mr-1" />
                    Delete
                  </Button>
                  
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onViewDraft(draft)}
                    >
                      <Eye size={14} className="mr-1" />
                      View
                    </Button>
                    
                    <Button 
                      size="sm"
                      onClick={() => handleSaveToGrowthPlans(draft)}
                      className="bg-martius hover:bg-martius-200 text-gray-800"
                    >
                      <Save size={14} className="mr-1" />
                      Save
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};
