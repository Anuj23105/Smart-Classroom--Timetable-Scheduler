import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const Navbar = ({ user, notifications, onToggleSidebar, sidebarOpen }) => {
  const { logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications?.filter(n => !n.read)?.length || 0;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student': return 'fas fa-user-graduate';
      case 'teacher': return 'fas fa-chalkboard-teacher';
      case 'admin': return 'fas fa-user-shield';
      default: return 'fas fa-user';
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button 
          className="sidebar-toggle"
          onClick={onToggleSidebar}
          title={sidebarOpen ? 'Close Sidebar' : 'Open Sidebar'}
        >
          <i className={`fas ${sidebarOpen ? 'fa-times' : 'fa-bars'}`}></i>
        </button>
        
        <div className="navbar-brand">
          <span className="brand-icon">
            <i className="fas fa-calendar-alt"></i>
          </span>
          <span className="brand-text">Smart Timetable</span>
        </div>
      </div>

      <div className="navbar-right">
        {/* Notifications */}
        <div className="navbar-item" ref={notificationRef}>
          <button 
            className="notification-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <i className="fas fa-bell"></i>
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>
          
          {showNotifications && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <h4>Notifications</h4>
              </div>
              <div className="dropdown-body">
                {notifications && notifications.length > 0 ? (
                  notifications.slice(0, 5).map((notification) => (
                    <div 
                      key={notification._id} 
                      className={`notification-item ${
                        !notification.read ? 'unread' : ''
                      }`}
                    >
                      <div className="notification-content">
                        <h5>{notification.title}</h5>
                        <p>{notification.message}</p>
                        <span className="notification-time">
                          {new Date(notification.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-notifications">
                    <p>No new notifications</p>
                  </div>
                )}
              </div>
              {notifications && notifications.length > 5 && (
                <div className="dropdown-footer">
                  <a href="/notifications" className="view-all-link">
                    View all notifications
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="navbar-item" ref={profileRef}>
          <button 
            className="profile-btn"
            onClick={() => setShowProfile(!showProfile)}
            title="Profile"
          >
            <i className={getRoleIcon(user?.role)}></i>
            <span className="profile-name">{user?.name}</span>
            <i className="fas fa-chevron-down"></i>
          </button>
          
          {showProfile && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <h4>{user?.name}</h4>
                <p className="user-role">
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </p>
                <p className="user-email">{user?.email}</p>
              </div>
              <div className="dropdown-body">
                <a href="/profile" className="dropdown-item">
                  <i className="fas fa-user"></i> My Profile
                </a>
                <a href="/settings" className="dropdown-item">
                  <i className="fas fa-cog"></i> Settings
                </a>
                <a href="/help" className="dropdown-item">
                  <i className="fas fa-question-circle"></i> Help
                </a>
              </div>
              <div className="dropdown-footer">
                <button className="logout-btn" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt"></i> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;