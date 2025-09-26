import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Layout Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Auth Components
import Login from './components/Login';
import Register from './components/Register';

// Dashboard Pages
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Old Task Components (kept for reference)
import TaskList from './components/TaskList';
import AddTask from './components/AddTask';
import EditTask from './components/EditTask';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected Routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardRouter />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardRouter />
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Student Routes */}
              <Route path="/timetable" element={
                <ProtectedRoute allowedRoles={['student']}>
                  <Layout>
                    <div className="page-content">
                      <h1>My Timetable</h1>
                      <p>Timetable view coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/attendance" element={
                <ProtectedRoute allowedRoles={['student', 'teacher']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Attendance</h1>
                      <p>Attendance management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/free-rooms" element={
                <ProtectedRoute allowedRoles={['student']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Free Study Rooms</h1>
                      <p>Room finder coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Teacher Routes */}
              <Route path="/schedule" element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <Layout>
                    <div className="page-content">
                      <h1>My Teaching Schedule</h1>
                      <p>Teaching schedule coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/reschedule" element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Reschedule Classes</h1>
                      <p>Class rescheduling coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/students" element={
                <ProtectedRoute allowedRoles={['teacher']}>
                  <Layout>
                    <div className="page-content">
                      <h1>My Students</h1>
                      <p>Student management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Admin Routes */}
              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Analytics</h1>
                      <p>Analytics dashboard coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/timetables" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Manage Timetables</h1>
                      <p>Timetable management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/classrooms" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Classroom Management</h1>
                      <p>Classroom management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/subjects" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Subject Management</h1>
                      <p>Subject management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/users" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <div className="page-content">
                      <h1>User Management</h1>
                      <p>User management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/reports" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Layout>
                    <div className="page-content">
                      <h1>Reports</h1>
                      <p>Reports dashboard coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Common Routes */}
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <Layout>
                    <div className="page-content">
                      <h1>Notifications</h1>
                      <p>Notifications page coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout>
                    <div className="page-content">
                      <h1>Profile</h1>
                      <p>Profile management coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/settings" element={
                <ProtectedRoute>
                  <Layout>
                    <div className="page-content">
                      <h1>Settings</h1>
                      <p>Settings page coming soon...</p>
                    </div>
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Legacy Task Routes (kept for reference) */}
              <Route path="/tasks" element={
                <ProtectedRoute>
                  <Layout>
                    <TaskList />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/tasks/add" element={
                <ProtectedRoute>
                  <Layout>
                    <AddTask />
                  </Layout>
                </ProtectedRoute>
              } />

              <Route path="/tasks/edit/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <EditTask />
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

// Dashboard Router Component to route to correct dashboard based on user role
const DashboardRouter = () => {
  return (
    <ProtectedRoute>
      <RoleDashboard />
    </ProtectedRoute>
  );
};

// Role-based Dashboard Component
const RoleDashboard = () => {
  const { user } = useAuth();
  
  switch (user?.role) {
    case 'student':
      return <StudentDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return (
        <div className="no-role-dashboard">
          <div className="dashboard-header">
            <h2>Welcome to Smart Timetable System</h2>
            <p>Your dashboard will be available once your role is confirmed.</p>
          </div>
        </div>
      );
  }
};

export default App;