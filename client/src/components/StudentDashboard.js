import React from 'react';
import { Routes, Route, Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StudentHome from './student/StudentHome';
import ScanQR from './student/ScanQR';
import MyAttendance from './student/MyAttendance';
import './Dashboard.css';

const StudentDashboard = () => {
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
    return location.pathname === path || 
           (path === '/student/home' && location.pathname === '/student');
  };

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>🎓 Attendance Management</h2>
        </div>
        <div className="nav-links">
          <Link 
            to="/student/home" 
            className={isActive('/student/home') ? 'active' : ''}
          >
            🏠 Home
          </Link>
          <Link 
            to="/student/scan" 
            className={isActive('/student/scan') ? 'active' : ''}
          >
            📷 Mark Attendance
          </Link>
          <Link 
            to="/student/attendance" 
            className={isActive('/student/attendance') ? 'active' : ''}
          >
            📊 My Attendance
          </Link>
        </div>
        <div className="nav-user">
          <div className="user-info">
            <span className="user-name">👤 {user?.name}</span>
            <span className="user-role">Student</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </nav>
      <main className="dashboard-content">
        <Routes>
          <Route path="home" element={<StudentHome />} />
          <Route path="scan" element={<ScanQR />} />
          <Route path="attendance" element={<MyAttendance />} />
          <Route path="" element={<Navigate to="/student/home" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default StudentDashboard;

