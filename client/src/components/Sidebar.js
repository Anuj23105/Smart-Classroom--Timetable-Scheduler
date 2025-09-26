import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ user, isOpen, isMobile }) => {
  const getRoleNavItems = (role) => {
    switch (role) {
      case 'student':
        return [
          { path: '/dashboard', icon: 'fas fa-home', label: 'Dashboard' },
          { path: '/timetable', icon: 'fas fa-calendar', label: 'My Timetable' },
          { path: '/attendance', icon: 'fas fa-check-circle', label: 'Attendance' },
          { path: '/free-rooms', icon: 'fas fa-door-open', label: 'Free Rooms' },
          { path: '/notifications', icon: 'fas fa-bell', label: 'Notifications' },
          { path: '/profile', icon: 'fas fa-user', label: 'Profile' }
        ];
      case 'teacher':
        return [
          { path: '/dashboard', icon: 'fas fa-home', label: 'Dashboard' },
          { path: '/schedule', icon: 'fas fa-calendar-alt', label: 'My Schedule' },
          { path: '/attendance', icon: 'fas fa-clipboard-check', label: 'Mark Attendance' },
          { path: '/reschedule', icon: 'fas fa-exchange-alt', label: 'Reschedule Classes' },
          { path: '/students', icon: 'fas fa-users', label: 'My Students' },
          { path: '/resources', icon: 'fas fa-laptop', label: 'Resources' },
          { path: '/notifications', icon: 'fas fa-bell', label: 'Notifications' },
          { path: '/profile', icon: 'fas fa-user', label: 'Profile' }
        ];
      case 'admin':
        return [
          { path: '/dashboard', icon: 'fas fa-tachometer-alt', label: 'Dashboard' },
          { path: '/analytics', icon: 'fas fa-chart-bar', label: 'Analytics' },
          { path: '/timetables', icon: 'fas fa-table', label: 'Manage Timetables' },
          { path: '/classrooms', icon: 'fas fa-building', label: 'Classrooms' },
          { path: '/subjects', icon: 'fas fa-book', label: 'Subjects' },
          { path: '/users', icon: 'fas fa-users-cog', label: 'Users' },
          { path: '/reports', icon: 'fas fa-file-alt', label: 'Reports' },
          { path: '/settings', icon: 'fas fa-cog', label: 'Settings' }
        ];
      default:
        return [];
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student': return 'fas fa-user-graduate';
      case 'teacher': return 'fas fa-chalkboard-teacher';
      case 'admin': return 'fas fa-user-shield';
      default: return 'fas fa-user';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'student': return '#3498db';
      case 'teacher': return '#2ecc71';
      case 'admin': return '#e67e22';
      default: return '#6c757d';
    }
  };

  const navItems = getRoleNavItems(user?.role);

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-content">
        {/* Role Header */}
        <div className="sidebar-header">
          <div className="role-indicator">
            <div 
              className="role-icon"
              style={{ color: getRoleColor(user?.role) }}
            >
              <i className={getRoleIcon(user?.role)}></i>
            </div>
            <div className="role-text">
              <div className="role-name">
                {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
              </div>
              <div className="user-name">{user?.name}</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.path} className="nav-item">
                <NavLink
                  to={item.path}
                  className={({ isActive }) => 
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                  end={item.path === '/dashboard'}
                >
                  <span className="nav-icon">
                    <i className={item.icon}></i>
                  </span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-version">
            <small className="text-muted">v1.0.0</small>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;