import React from 'react';
import { Send, Loader2, Plus, Clock } from 'lucide-react';
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Text area component for form inputs
const TextArea = ({ id, className, ...props }) => {
  return (
    <textarea
      id={id}
      className={`flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y max-h-[300px] overflow-auto ${className}`}
      {...props}
    />
  );
};

/**
 * CheckinFormCard component
 * This component renders a form for users to check in and request career advice.
 */
export default function CheckinFormCard  ({ 
  form, 
  activeTab, 
  setActiveTab, 
  loading, 
  recentCheckins, 
  onSubmit 
}) {
  // Navigate through tabs
  const nextTab = () => {
    if (activeTab === 'situation') setActiveTab('goal');
    else if (activeTab === 'goal') setActiveTab('request');
  };
  
  const previousTab = () => {
    if (activeTab === 'request') setActiveTab('goal');
    else if (activeTab === 'goal') setActiveTab('situation');
  };
  
  // Handle applying a suggestion to a form field
  const applySuggestion = (fieldName, text) => {
    form.setValue(fieldName, text, { shouldValidate: true });
    
  };
  
  
  // Render suggestion items for a field
  const renderSuggestions = (fieldName, suggestions) => {
    if (!suggestions || suggestions.length === 0) return null;
    
    return (
      <div className="mt-2 overflow-hidden">
        <div className="flex items-center text-xs text-gray-500 mb-1">
          <Clock size={12} className="mr-1" /> Recent inputs:
        </div>
        <div className="space-y-1">
          {suggestions.map((suggestion, index) => (
            <div 
              key={index}
              className="flex items-center gap-1 hover:bg-gray-50 cursor-pointer py-1 px-1 rounded overflow-hidden w-full"
              onClick={() => applySuggestion(fieldName, suggestion)}
            >
              <Plus size={12} className="flex-shrink-0 text-gray-400" />
              <span className="text-xs text-gray-600 truncate block w-full">
                {suggestion}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Request Career Advice</CardTitle>
        <CardDescription>
          Tell us what's on your mind and what kind of guidance you're looking for
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-3 mb-6">
                <TabsTrigger value="situation">Current Situation</TabsTrigger>
                <TabsTrigger value="goal">Your Goal</TabsTrigger>
                <TabsTrigger value="request">Advice Needed</TabsTrigger>
              </TabsList>
              
              <TabsContent value="situation">
                <FormField
                  control={form.control}
                  name="current_situation"
                  rules={{ required: "Please describe your current situation" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Situation</FormLabel>
                      <FormDescription>
                        Describe your current role, skills, and any recent changes or challenges
                      </FormDescription>
                      <FormControl>
                        <TextArea 
                          {...field} 
                          placeholder="I'm currently working as a developer using vanilla JavaScript and Symfony. I've been in this role for two years but want to transition to more modern technologies..."
                        />
                      </FormControl>
                      <FormMessage />
                      {renderSuggestions('current_situation', recentCheckins.situations)}
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end mt-6">
                  <Button 
                    type="button" 
                    onClick={nextTab}
                    className="bg-martius hover:bg-martius-200 text-gray-800"
                  >
                    Next
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="goal">
                <FormField
                  control={form.control}
                  name="specific_goal"
                  rules={{ required: "Please describe your goal" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Goal</FormLabel>
                      <FormDescription>
                        What specific career goal are you working toward?
                      </FormDescription>
                      <FormControl>
                        <TextArea 
                          {...field} 
                          placeholder="My goal is to get hired by a FAANG company within the next year. I'm based in New Zealand and am willing to relocate if necessary..."
                        />
                      </FormControl>
                      <FormMessage />
                      {renderSuggestions('specific_goal', recentCheckins.goals)}
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-between mt-6">
                  <Button 
                    type="button" 
                    onClick={previousTab}
                    variant="outline"
                  >
                    Back
                  </Button>
                  <Button 
                    type="button" 
                    onClick={nextTab}
                    className="bg-martius hover:bg-martius-200 text-gray-800"
                  >
                    Next
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="request">
                <FormField
                  control={form.control}
                  name="advice_request"
                  rules={{ required: "Please describe what advice you're looking for" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Advice Needed</FormLabel>
                      <FormDescription>
                        What specific guidance are you looking for?
                      </FormDescription>
                      <FormControl>
                        <TextArea 
                          {...field} 
                          placeholder="I need advice on what skills to focus on, what certifications would be most valuable, and how to overcome the challenge of being based in New Zealand when applying to these companies..."
                        />
                      </FormControl>
                      <FormMessage />
                      {renderSuggestions('advice_request', recentCheckins.requests)}
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-between mt-6">
                  <Button 
                    type="button" 
                    onClick={previousTab}
                    variant="outline"
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit"
                    disabled={loading}
                    className="bg-martius hover:bg-martius-200 text-gray-800"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Generating Advice...
                      </>
                    ) : (
                      <>
                        <Send size={16} className="mr-2" />
                        Get Advice
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
