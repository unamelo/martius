import React, { useState } from 'react';
import Layout from '../components/career-advisor/Layout';
import Dashboard from '../components/career-advisor/Dashboard';
import CareerCheckinForm from '../components/career-advisor/CareerCheckinForm';
import UserProfileForm from '../components/career-advisor/UserProFileForm';
import Drafts from '../components/career-advisor/Drafts';
import GrowthPlanList from '../components/career-advisor/growth-plans/GrowthPlanList';

/**
 * Main component that serves as the main entry point for the app.
 */
export default function Main() {
    const [activeSection, setActiveSection] = useState('dashboard');
    const [currentReport, setCurrentReport] = useState(null);
    const [showLatestDraft, setShowLatestDraft] = useState(false);
    
    const handleStartCheckin = () => {
        setActiveSection('checkin');
    };
    
    const handleAdviceReceived = (adviceData) => {
        setCurrentReport(adviceData);
        setActiveSection('reports');
    };
    
    const handleSectionChange = (section, showLatest = false) => {
        setActiveSection(section);
        if (section === 'drafts') {
            setShowLatestDraft(showLatest);
        }
    };
    return (
        <Layout activeSection={activeSection} setActiveSection={handleSectionChange}>
            {activeSection === 'dashboard' && (
                <Dashboard 
                    onStartCheckin={handleStartCheckin} 
                    setActiveSection={handleSectionChange} 
                />
            )}

            {activeSection === 'profile' && (
                <UserProfileForm />
            )}
            
            {activeSection === 'checkin' && (
                <CareerCheckinForm 
                    onAdviceReceived={handleAdviceReceived} 
                    onSectionChange={handleSectionChange} 
                />
            )}
            
            {activeSection === 'drafts' && (
                <Drafts 
                    setActiveSection={handleSectionChange} 
                    showLatestDraft={showLatestDraft} 
                />
            )}
            
            {activeSection === 'reports' && (
                <GrowthPlanList advice={currentReport} />
            )}
        </Layout>
    );
}
