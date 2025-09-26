import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [freeRooms, setFreeRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [timetableRes, attendanceRes, freeRoomsRes] = await Promise.all([
        axios.get('/api/timetables/my-timetable'),
        axios.get('/api/attendance/my-attendance'),
        axios.get('/api/classrooms/free-rooms')
      ]);

      setTimetable(timetableRes.data);
      setAttendance(attendanceRes.data);
      setFreeRooms(freeRoomsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTodaysClasses = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return timetable.filter(cls => cls.day === today);
  };

  const getNextClass = () => {
    const todaysClasses = getTodaysClasses();
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    return todaysClasses.find(cls => {
      const classTime = parseInt(cls.startTime.split(':')[0]) * 60 + 
                       parseInt(cls.startTime.split(':')[1]);
      return classTime > currentTime;
    });
  };

  const getAttendancePercentage = () => {
    if (attendance.length === 0) return 0;
    const present = attendance.filter(att => att.status === 'present').length;
    return Math.round((present / attendance.length) * 100);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const nextClass = getNextClass();
  const todaysClasses = getTodaysClasses();
  const attendancePercentage = getAttendancePercentage();

  return (
    <div className="dashboard-container">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Here's what's happening with your studies today.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#3498db' }}>
            <i className="fas fa-calendar-day"></i>
          </div>
          <div className="stat-content">
            <h3>{todaysClasses.length}</h3>
            <p>Classes Today</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#2ecc71' }}>
            <i className="fas fa-percentage"></i>
          </div>
          <div className="stat-content">
            <h3>{attendancePercentage}%</h3>
            <p>Attendance Rate</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#e67e22' }}>
            <i className="fas fa-door-open"></i>
          </div>
          <div className="stat-content">
            <h3>{freeRooms.length}</h3>
            <p>Free Rooms Now</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#9b59b6' }}>
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-content">
            <h3>{nextClass ? nextClass.startTime : 'None'}</h3>
            <p>Next Class</p>
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Today's Timetable */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-calendar mr-2"></i>
            Today's Schedule
          </h3>
          {todaysClasses.length > 0 ? (
            <div className="timetable-today">
              {todaysClasses.map((cls, index) => (
                <div key={index} className="class-item">
                  <div className="class-time">
                    {cls.startTime} - {cls.endTime}
                  </div>
                  <div className="class-details">
                    <h4>{cls.subject.name}</h4>
                    <p>{cls.classroom.name} • {cls.teacher.name}</p>
                  </div>
                  <div className="class-status">
                    {cls.startTime <= new Date().toLocaleTimeString('en-US', { 
                      hour12: false, 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    }) ? (
                      <span className="status-badge active">In Progress</span>
                    ) : (
                      <span className="status-badge">Upcoming</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-data">
              <i className="fas fa-calendar-times fa-3x mb-3 text-muted"></i>
              <p>No classes scheduled for today</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-bolt mr-2"></i>
            Quick Actions
          </h3>
          <div className="quick-actions">
            <a href="/timetable" className="action-btn">
              <i className="fas fa-calendar-alt"></i>
              <span>View Full Timetable</span>
            </a>
            <a href="/attendance" className="action-btn">
              <i className="fas fa-check-circle"></i>
              <span>Check Attendance</span>
            </a>
            <a href="/free-rooms" className="action-btn">
              <i className="fas fa-door-open"></i>
              <span>Find Study Rooms</span>
            </a>
            <a href="/notifications" className="action-btn">
              <i className="fas fa-bell"></i>
              <span>View Notifications</span>
            </a>
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-chart-line mr-2"></i>
            Recent Attendance
          </h3>
          {attendance.slice(0, 5).map((att, index) => (
            <div key={index} className="attendance-item">
              <div className="attendance-subject">{att.subject.name}</div>
              <div className="attendance-date">
                {new Date(att.date).toLocaleDateString()}
              </div>
              <div className={`attendance-status ${att.status}`}>
                <i className={`fas ${att.status === 'present' ? 'fa-check' : 'fa-times'}`}></i>
                {att.status}
              </div>
            </div>
          ))}
        </div>

        {/* Free Rooms */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-door-open mr-2"></i>
            Available Study Rooms
          </h3>
          {freeRooms.slice(0, 5).map((room, index) => (
            <div key={index} className="room-item">
              <div className="room-name">
                <i className="fas fa-home"></i>
                {room.name}
              </div>
              <div className="room-capacity">
                Capacity: {room.capacity}
              </div>
              <div className="room-resources">
                {room.resources.map(resource => (
                  <span key={resource} className="resource-tag">
                    {resource}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;