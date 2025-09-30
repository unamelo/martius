import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Send, Loader2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/api'; // Import your API client
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import CheckinFormCard from './check-in/CheckinFormCard';

/**
 * Check in component section 
 */
export default function CareerCheckinForm ({ onAdviceReceived, onSectionChange }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('situation');
  const [aiAdvice, setAiAdvice] = useState(null);
  const [recentCheckins, setRecentCheckins] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  // Initialize form
  const form = useForm({
    defaultValues: {
      current_situation: '',
      specific_goal: '',
      advice_request: ''
    }
  });
  
  // Fetch recent check-ins when component mounts
  useEffect(() => {
    fetchRecentCheckins();
  }, [user]);
  
  // Function to fetch recent check-ins
  const fetchRecentCheckins = async () => {
    if (!user) return;
    
    try {
      setLoadingRecent(true);
      const response = await api.get('/career/growth-plans');
      if (response.data && Array.isArray(response.data)) {
        // Get the last 3 unique inputs for each field
        const uniqueSituations = [...new Set(response.data.map(item => item.current_situation))].slice(0, 3);
        const uniqueGoals = [...new Set(response.data.map(item => item.specific_goal))].slice(0, 3);
        const uniqueRequests = [...new Set(response.data.map(item => item.advice_request))].slice(0, 3);
        
        setRecentCheckins({
          situations: uniqueSituations,
          goals: uniqueGoals,
          requests: uniqueRequests
        });
      }
    } catch (error) {
      console.error('Error fetching recent check-ins:', error);
    } finally {
      setLoadingRecent(false);
    }
  };
  
  // Submit form and generate AI advice
  const onSubmit = async (data) => {
    if (!user) return;
    
    try {
      setLoading(true);
      setError(null);
      
      // Call the backend API endpoint
      const response = await api.post('/career/checkin', data);
      
      // The API should return the advice data in the format:
      // { id, checkin_id, ai_prompt, advice, created_at }
      const adviceData = response.data;
      
      // Update state with advice
      setAiAdvice(adviceData);
      
      // Notify parent component if callback provided
      if (onAdviceReceived) {
        onAdviceReceived(adviceData);
      }

      // navigate to the main page and change the section
      if (onSectionChange) {
        onSectionChange('drafts', true); // Pass true to show latest draft
      }
      
    } catch (error) {
      console.error('Error generating advice:', error);
      setError(error.response?.data?.detail || 'An error occurred while generating advice. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle saving to growth plans
  const handleSaveToGrowthPlans = async () => {
    if (!aiAdvice?.id) return;
    
    try {
      // Call the backend API to save to growth plans
      await api.post('/career/save-advice', { 
        adviceId: aiAdvice.id 
      });
      
      // Show confirmation
      alert('Saved to Growth Plans successfully!');
    } catch (error) {
      console.error('Error saving to growth plans:', error);
      alert('Failed to save to Growth Plans. Please try again.');
    }
  };
  
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-3">
        <h1 className="text-2xl font-medium mb-2">Career Check-in</h1>
        <p className="text-sm text-gray-600">
          Share your current situation and get personalized career guidance.
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {!aiAdvice ? (
        <CheckinFormCard 
          form={form}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          loading={loading}
          recentCheckins={recentCheckins}
          onSubmit={onSubmit}
        />

      ) : (
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Your Career Advice</CardTitle>
            <CardDescription>
              Personalized guidance based on your situation and goals
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="prose prose-sm max-w-none">
              {/* Render markdown content - you'll need a markdown renderer like react-markdown */}
              <pre className="whitespace-pre-wrap text-sm">{aiAdvice.advice}</pre>
            </div>
          </CardContent>
          
          <CardFooter className="flex justify-between">
            <Button 
              onClick={() => setAiAdvice(null)}
              variant="outline"
            >
              Start New Check-in
            </Button>
            <Button 
              className="bg-martius hover:bg-martius-200 text-gray-800"
              onClick={handleSaveToGrowthPlans}
            >
              Save to Growth Plans
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
};