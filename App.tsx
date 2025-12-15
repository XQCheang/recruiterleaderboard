
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Recruiter } from './types';
import { getStoredData } from './services/storage';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState<Recruiter | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0); 
  const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    // Load initial data
    setRecruiters(getStoredData());

    // Check admin session
    const savedAdmin = sessionStorage.getItem('is_admin');
    if (savedAdmin === 'true') {
        setIsAdmin(true);
    }
  }, [refreshTrigger]);

  const handleAdminLogin = () => {
      sessionStorage.setItem('is_admin', 'true');
      setIsAdmin(true);
      setCurrentUser(null);
      setIsLoginOpen(false);
  };

  const handleRecruiterSelect = (recruiter: Recruiter) => {
      setCurrentUser(recruiter);
      setIsAdmin(false); // Ensure admin is off if switching to user
      setIsLoginOpen(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('is_admin');
    setIsAdmin(false);
    setCurrentUser(null);
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
    setRecruiters(getStoredData());
  };

  return (
    <Layout 
      isAdmin={isAdmin} 
      onLoginClick={() => setIsLoginOpen(true)} 
      onLogout={handleLogout}
      currentUserName={currentUser?.name}
    >
      <Dashboard 
          currentUser={currentUser}
          isAdmin={isAdmin}
          onRefreshData={triggerRefresh} 
          key={refreshTrigger} 
      />

      {isLoginOpen && (
        <Login 
          recruiters={recruiters}
          onRecruiterSelect={handleRecruiterSelect}
          onAdminLogin={handleAdminLogin}
          onCancel={() => setIsLoginOpen(false)}
        />
      )}
    </Layout>
  );
}
