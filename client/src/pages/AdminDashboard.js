import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState({});
  const [recentActivities, setRecentActivities] = useState([]);
  const [systemStats, setSystemStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, activitiesRes, statsRes] = await Promise.all([
        axios.get('/api/analytics/overview'),
        axios.get('/api/analytics/recent-activities'),
        axios.get('/api/analytics/system-stats')
      ]);

      setAnalytics(analyticsRes.data);
      setRecentActivities(activitiesRes.data);
      setSystemStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set default values in case of error
      setAnalytics({
        totalUsers: 0,
        totalClasses: 0,
        totalClassrooms: 0,
        utilizationRate: 0
      });
      setRecentActivities([]);
      setSystemStats({
        uptime: '0 days',
        avgResponseTime: '0ms',
        errorRate: '0%'
      });
    } finally {
      setLoading(false);
    }
  };

  const generateTimetable = async () => {
    try {
      setLoading(true);
      await axios.post('/api/timetables/generate');
      alert('Timetable generation started! This may take a few minutes.');
    } catch (error) {
      console.error('Error generating timetable:', error);
      alert('Error generating timetable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>System overview and management tools for {user?.name}</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#3498db' }}>
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-content">
            <h3>{analytics.totalUsers || 0}</h3>
            <p>Total Users</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#2ecc71' }}>
            <i className="fas fa-chalkboard"></i>
          </div>
          <div className="stat-content">
            <h3>{analytics.totalClasses || 0}</h3>
            <p>Active Classes</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#e67e22' }}>
            <i className="fas fa-building"></i>
          </div>
          <div className="stat-content">
            <h3>{analytics.totalClassrooms || 0}</h3>
            <p>Classrooms</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#9b59b6' }}>
            <i className="fas fa-chart-pie"></i>
          </div>
          <div className="stat-content">
            <h3>{analytics.utilizationRate || 0}%</h3>
            <p>Utilization Rate</p>
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Quick Management Actions */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-tools mr-2"></i>
            Quick Management
          </h3>
          <div className="admin-actions">
            <button 
              className="action-btn-full"
              onClick={generateTimetable}
              disabled={loading}
            >
              <i className="fas fa-magic"></i>
              <span>Auto-Generate Timetables</span>
            </button>
            <a href="/users" className="action-btn-full">
              <i className="fas fa-user-plus"></i>
              <span>Manage Users</span>
            </a>
            <a href="/classrooms" className="action-btn-full">
              <i className="fas fa-door-open"></i>
              <span>Manage Classrooms</span>
            </a>
            <a href="/subjects" className="action-btn-full">
              <i className="fas fa-book"></i>
              <span>Manage Subjects</span>
            </a>
            <a href="/reports" className="action-btn-full">
              <i className="fas fa-chart-bar"></i>
              <span>View Reports</span>
            </a>
          </div>
        </div>

        {/* System Statistics */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-server mr-2"></i>
            System Health
          </h3>
          <div className="system-stats">
            <div className="stat-row">
              <span className="stat-label">System Uptime</span>
              <span className="stat-value">{systemStats.uptime || 'N/A'}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Avg Response Time</span>
              <span className="stat-value">{systemStats.avgResponseTime || 'N/A'}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Error Rate</span>
              <span className="stat-value">{systemStats.errorRate || 'N/A'}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Database Status</span>
              <span className="stat-value status-online">
                <i className="fas fa-circle"></i> Online
              </span>
            </div>
          </div>
        </div>

        {/* Department Distribution */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-chart-donut mr-2"></i>
            Department Distribution
          </h3>
          <div className="department-chart">
            {analytics.departmentStats && analytics.departmentStats.map((dept, index) => (
              <div key={index} className="dept-stat">
                <div className="dept-name">{dept.department}</div>
                <div className="dept-bar">
                  <div 
                    className="dept-fill"
                    style={{ 
                      width: `${(dept.count / analytics.totalUsers) * 100}%`,
                      backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                    }}
                  ></div>
                </div>
                <div className="dept-count">{dept.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-history mr-2"></i>
            Recent System Activities
          </h3>
          {recentActivities.length > 0 ? (
            <div className="activities-list">
              {recentActivities.slice(0, 5).map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-icon">
                    <i className={`fas ${activity.icon || 'fa-info-circle'}`}></i>
                  </div>
                  <div className="activity-details">
                    <div className="activity-title">{activity.title}</div>
                    <div className="activity-description">{activity.description}</div>
                    <div className="activity-time">
                      {new Date(activity.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-data">
              <i className="fas fa-clock fa-2x mb-2 text-muted"></i>
              <p>No recent activities</p>
            </div>
          )}
        </div>

        {/* Classroom Utilization */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-chart-bar mr-2"></i>
            Classroom Utilization
          </h3>
          <div className="utilization-chart">
            {analytics.classroomUtilization && analytics.classroomUtilization.map((room, index) => (
              <div key={index} className="utilization-item">
                <div className="room-name">{room.name}</div>
                <div className="utilization-bar">
                  <div 
                    className="utilization-fill"
                    style={{ 
                      width: `${room.utilization}%`,
                      backgroundColor: room.utilization > 80 ? '#e74c3c' : 
                                     room.utilization > 60 ? '#f39c12' : '#27ae60'
                    }}
                  ></div>
                </div>
                <div className="utilization-percentage">{room.utilization}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* System Alerts */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-exclamation-triangle mr-2"></i>
            System Alerts
          </h3>
          <div className="alerts-list">
            <div className="alert-item success">
              <i className="fas fa-check-circle"></i>
              <div>
                <h4>Database Backup</h4>
                <p>Completed successfully at 2:00 AM</p>
              </div>
            </div>
            <div className="alert-item warning">
              <i className="fas fa-exclamation-triangle"></i>
              <div>
                <h4>High Server Load</h4>
                <p>CPU usage above 85% for the last hour</p>
              </div>
            </div>
            <div className="alert-item info">
              <i className="fas fa-info-circle"></i>
              <div>
                <h4>Scheduled Maintenance</h4>
                <p>System maintenance planned for next Sunday</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;