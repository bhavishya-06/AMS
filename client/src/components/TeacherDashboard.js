import React from 'react';
import { Routes, Route, Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Courses from './teacher/Courses';
import Sessions from './teacher/Sessions';
import CreateSession from './teacher/CreateSession';
import SessionDetail from './teacher/SessionDetail';
import './Dashboard.css';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>🎓 Attendance Management</h2>
        </div>
        <div className="nav-links">
          <Link 
            to="/teacher/courses" 
            className={isActive('/teacher/courses') ? 'active' : ''}
          >
            📚 Courses
          </Link>
          <Link 
            to="/teacher/sessions" 
            className={isActive('/teacher/sessions') ? 'active' : ''}
          >
            📅 Sessions
          </Link>
        </div>
        <div className="nav-user">
          <div className="user-info">
            <span className="user-name">👤 {user?.name}</span>
            <span className="user-role">Teacher</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </nav>
      <main className="dashboard-content">
        <Routes>
          <Route path="courses" element={<Courses />} />
          <Route path="sessions" element={<Sessions />} />
          <Route path="sessions/create" element={<CreateSession />} />
          <Route path="sessions/:sessionId" element={<SessionDetail />} />
          <Route path="" element={<Navigate to="/teacher/courses" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default TeacherDashboard;

