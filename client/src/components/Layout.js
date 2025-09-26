import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  const { user } = useAuth();
  const { notifications, isOnline } = useNotification();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="app-layout">
      <Navbar 
        user={user}
        notifications={notifications}
        onToggleSidebar={toggleSidebar}
        sidebarOpen={sidebarOpen}
      />
      
      <div className="layout-container">
        <Sidebar 
          user={user}
          isOpen={sidebarOpen}
          isMobile={isMobile}
        />
        
        <main className={`main-content ${
          sidebarOpen && !isMobile ? '' : 'sidebar-closed'
        }`}>
          <div className="content-wrapper">
            {children}
          </div>
        </main>
      </div>
      
      {!isOnline && (
        <div className="offline-banner">
          <i className="fas fa-wifi"></i>
          You are currently offline. Some features may be limited.
        </div>
      )}
    </div>
  );
};

export default Layout;