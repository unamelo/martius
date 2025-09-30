import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { PlusCircle, XCircle, Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/api'; 
import { cn } from '@/lib/utils';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

// Define the profile data structure
const defaultProfile = {
  professional_background: '',
  current_job_role: '',
  years_experience: '',
  skills: [],
  certifications: [],
  education: '',
  location: '',
  demographic_factors: '',
  career_goals: ''
};

/**
 * User Profile Form Component
 * This component allows users to view and edit their profile information.
 */
export default function UserProfileForm (){
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Initialize form with react-hook-form
  const form = useForm({
    defaultValues: defaultProfile,
  });

  // Fetch existing profile data
  useEffect(() => {
    const fetchProfile = async () => {
      console.log('Fetching profile for user:', user);
      
      if (!user) return;
      
      try {
        setLoading(true);
        
        const response = await api.get('/users/profile');
        
        if (response.data) {
          // Transform data to match form structure
          const profile = {
            ...defaultProfile,
            ...response.data,
            skills: response.data.skills || [],
            certifications: response.data.certifications || [],
          };
          
          // Update form values
          Object.entries(profile).forEach(([key, value]) => {
            form.setValue(key, value);
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [user, form]);

  // Handle form submission
  const onSubmit = async (data) => {
    if (!user) return;
    
    try {
      setSaving(true);
      setMessage({ type: '', text: '' });
      
      const response = await api.post('/users/profile', {
        ...data,
        updated_at: new Date().toISOString(),
      });
      
      setMessage({ 
        type: 'success', 
        text: 'Profile saved successfully!' 
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      setMessage({ 
        type: 'error', 
        text: 'Failed to save profile. Please try again.' 
      });
    } finally {
      setSaving(false);
    }
  };

  const ArrayField = ({ name, label, description }) => {
    const [newItem, setNewItem] = useState('');
    const items = form.watch(name) || [];
    
    const addItem = () => {
      if (!newItem.trim()) return;
      form.setValue(name, [...items, newItem.trim()]);
      setNewItem('');
    };
    
    const removeItem = (index) => {
      const updatedItems = [...items];
      updatedItems.splice(index, 1);
      form.setValue(name, updatedItems);
    };
    
    return (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormDescription>{description}</FormDescription>
        
        <div className="flex gap-2 mb-2">
          <Input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder={`Add new ${label.toLowerCase()}`}
            className="flex-1"
          />
          <Button 
            type="button" 
            onClick={addItem}
            className="bg-martius hover:bg-martius-200 text-gray-800"
          >
            <PlusCircle size={16} className="mr-1" />
            Add
          </Button>
        </div>
        
        <div className="flex flex-wrap gap-2 mt-2">
          {items.map((item, index) => (
            <div 
              key={index}
              className="flex items-center bg-white/40 rounded-full px-3 py-1 text-sm"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="ml-2 text-gray-500 hover:text-red-500"
              >
                <XCircle size={14} />
              </button>
            </div>
          ))}
        </div>
      </FormItem>
    );
  };

  // TextArea component for longer text fields
  const TextArea = ({ id, ...props }) => {
    return (
      <textarea
        id={id}
        className="flex min-h-[80px] w-full rounded-md border border-input  px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        {...props}
      />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-2">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
      <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-3">
        <h1 className="text-2xl font-medium mb-2">Your Profile</h1>
        <p className="text-sm text-gray-600">
        This information helps generate more personalized career advice. Complete as much as you're comfortable sharing.
          </p>
      </div>
      
      <Card className="bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>Professional Information</CardTitle>
          <CardDescription>
            Tell us about your professional background and current situation
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Professional Background */}
              <FormField
                control={form.control}
                name="professional_background"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Professional Background</FormLabel>
                    <FormDescription>
                      Summarize your career journey so far
                    </FormDescription>
                    <FormControl>
                      <TextArea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Current Job Role */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="current_job_role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Job Role</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Years Experience */}
                <FormField
                  control={form.control}
                  name="years_experience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Years of Experience</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Skills */}
              <ArrayField 
                name="skills" 
                label="Skills" 
                description="List your technical and soft skills"
              />
              
              {/* Certifications */}
              <ArrayField 
                name="certifications" 
                label="Certifications" 
                description="List any relevant certifications or qualifications"
              />
              
              {/* Education */}
              <FormField
                control={form.control}
                name="education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Education</FormLabel>
                    <FormDescription>
                      Your educational background and qualifications
                    </FormDescription>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Separator className="my-4" />
              
              {/* Location */}
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormDescription>
                      Where you're currently based (relevant for regional career advice)
                    </FormDescription>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Demographic Factors */}
              <FormField
                control={form.control}
                name="demographic_factors"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Demographic Factors (Optional)</FormLabel>
                    <FormDescription>
                      Any demographic information that might be relevant for career guidance
                    </FormDescription>
                    <FormControl>
                      <TextArea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Career Goals */}
              <FormField
                control={form.control}
                name="career_goals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Career Goals</FormLabel>
                    <FormDescription>
                      Describe your long-term career aspirations
                    </FormDescription>
                    <FormControl>
                      <TextArea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Form message */}
              {message.text && (
                <div
                  className={cn(
                    "p-3 rounded text-sm",
                    message.type === 'success' ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  )}
                >
                  {message.text}
                </div>
              )}
            </form>
          </Form>
        </CardContent>
        
        <CardFooter>
          <Button 
            onClick={form.handleSubmit(onSubmit)}
            disabled={saving}
            className="bg-martius hover:bg-martius-200 text-gray-800"
          >
            {saving ? (
              <>
                <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-solid border-current border-r-transparent"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={16} className="mr-2" />
                Save Profile
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

