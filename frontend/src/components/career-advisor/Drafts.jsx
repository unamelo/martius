import React, { useState, useEffect } from 'react';
import DraftsList from './drafts/DraftsList';
import DraftView from './drafts/DraftView';
import api from '@/api';


/**
 * Drafts component to manage and display drafts.
 */
export default function Drafts({ setActiveSection, showLatestDraft = false }) {
  const [currentDraft, setCurrentDraft] = useState(null);
  
  // Only auto-select the most recent draft if coming from AI advice flow
  useEffect(() => {
    if (showLatestDraft) {
      const fetchLatestDraft = async () => {
        try {
          const response = await api.get('/career/drafts');
          if (response.data && response.data.length > 0) {
            // Sort by created_at date if needed
            const sortedDrafts = [...response.data].sort((a, b) => 
              new Date(b.created_at) - new Date(a.created_at)
            );
            setCurrentDraft(sortedDrafts[0]);
          }
        } catch (error) {
          console.error('Error loading drafts:', error);
        }
      };
      
      fetchLatestDraft();
    }
  }, [showLatestDraft]);
  
  const handleViewDraft = (draft) => {
    setCurrentDraft(draft);
  };
  
  const handleBackToDrafts = () => {
    setCurrentDraft(null);
  };
  
  const handleSaveDraft = async (draft) => {
    try {
      await api.post('/career/save-advice', { adviceId: draft.id });
      // Navigate to growth plans after saving
      setActiveSection('reports');
    } catch (err) {
      console.error('Error saving to growth plans:', err);
      alert('Failed to save to growth plans. Please try again.');
    }
  };
  
  const handleDeleteDraft = async (draft) => {
    try {
      await api.delete(`/career/draft/${draft.id}`);
      // Go back to drafts list after deletion
      setCurrentDraft(null);

    } catch (err) {
      console.error('Error deleting draft:', err);
      alert('Failed to delete draft. Please try again.');
      throw err; // Re-throw to let caller know the operation failed
    }
  };

  return (
    <div>
      {currentDraft ? (
        <DraftView 
          draft={currentDraft}
          onBack={handleBackToDrafts}
          onSave={handleSaveDraft}
          onDelete={handleDeleteDraft}
        />
      ) : (
        <DraftsList 
          onViewDraft={handleViewDraft}
          setActiveSection={setActiveSection}
        />
      )}
    </div>
  );
};
