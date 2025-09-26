import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [schedule, setSchedule] = useState([]);
  const [students, setStudents] = useState([]);
  const [pendingReschedules, setPendingReschedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [scheduleRes, studentsRes, reschedulesRes] = await Promise.all([
        axios.get('/api/timetables/my-schedule'),
        axios.get('/api/users/my-students'),
        axios.get('/api/timetables/pending-reschedules')
      ]);

      setSchedule(scheduleRes.data);
      setStudents(studentsRes.data);
      setPendingReschedules(reschedulesRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTodaysClasses = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return schedule.filter(cls => cls.day === today);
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

  const markAttendance = async (classId) => {
    try {
      await axios.post(`/api/attendance/mark/${classId}`);
      alert('Attendance marking initiated for this class');
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Error marking attendance. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const todaysClasses = getTodaysClasses();
  const nextClass = getNextClass();
  const totalStudents = students.length;
  const totalClasses = schedule.length;

  return (
    <div className="dashboard-container">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <h1>Good day, Prof. {user?.name}!</h1>
        <p>Manage your classes and track student progress.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#2ecc71' }}>
            <i className="fas fa-calendar-day"></i>
          </div>
          <div className="stat-content">
            <h3>{todaysClasses.length}</h3>
            <p>Classes Today</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#3498db' }}>
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-content">
            <h3>{totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#e67e22' }}>
            <i className="fas fa-exchange-alt"></i>
          </div>
          <div className="stat-content">
            <h3>{pendingReschedules.length}</h3>
            <p>Reschedule Requests</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ color: '#9b59b6' }}>
            <i className="fas fa-chalkboard"></i>
          </div>
          <div className="stat-content">
            <h3>{totalClasses}</h3>
            <p>Weekly Classes</p>
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Today's Schedule */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-calendar-alt mr-2"></i>
            Today's Teaching Schedule
          </h3>
          {todaysClasses.length > 0 ? (
            <div className="schedule-list">
              {todaysClasses.map((cls, index) => (
                <div key={index} className="schedule-item">
                  <div className="schedule-time">
                    {cls.startTime} - {cls.endTime}
                  </div>
                  <div className="schedule-details">
                    <h4>{cls.subject.name}</h4>
                    <p>{cls.classroom.name} • {cls.students?.length || 0} students</p>
                  </div>
                  <div className="schedule-actions">
                    <button 
                      className="btn btn-sm btn-primary"
                      onClick={() => markAttendance(cls._id)}
                    >
                      <i className="fas fa-check"></i>
                      Mark Attendance
                    </button>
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
            <a href="/schedule" className="action-btn">
              <i className="fas fa-calendar"></i>
              <span>View Full Schedule</span>
            </a>
            <a href="/attendance" className="action-btn">
              <i className="fas fa-clipboard-check"></i>
              <span>Attendance Records</span>
            </a>
            <a href="/reschedule" className="action-btn">
              <i className="fas fa-exchange-alt"></i>
              <span>Reschedule Request</span>
            </a>
            <a href="/students" className="action-btn">
              <i className="fas fa-users"></i>
              <span>My Students</span>
            </a>
          </div>
        </div>

        {/* Recent Students */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-user-graduate mr-2"></i>
            Recent Students
          </h3>
          {students.slice(0, 5).map((student, index) => (
            <div key={index} className="student-item">
              <div className="student-info">
                <h4>{student.name}</h4>
                <p>{student.studentId} • {student.department}</p>
              </div>
              <div className="student-stats">
                <span className="attendance-percentage">
                  {student.attendancePercentage || 0}% Attendance
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Pending Reschedules */}
        <div className="dashboard-card">
          <h3>
            <i className="fas fa-exclamation-triangle mr-2"></i>
            Pending Reschedule Requests
          </h3>
          {pendingReschedules.length > 0 ? (
            pendingReschedules.slice(0, 3).map((request, index) => (
              <div key={index} className="reschedule-item">
                <div className="reschedule-details">
                  <h4>{request.subject.name}</h4>
                  <p>
                    From: {request.originalDate} at {request.originalTime}<br/>
                    To: {request.requestedDate} at {request.requestedTime}
                  </p>
                </div>
                <div className="reschedule-actions">
                  <button className="btn btn-sm btn-success">
                    <i className="fas fa-check"></i>
                    Approve
                  </button>
                  <button className="btn btn-sm btn-danger ml-1">
                    <i className="fas fa-times"></i>
                    Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data">
              <i className="fas fa-check-circle fa-2x mb-2 text-success"></i>
              <p>No pending reschedule requests</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;