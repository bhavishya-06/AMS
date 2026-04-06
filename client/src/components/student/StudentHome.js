import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './StudentComponents.css';

const StudentHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="student-home">
      <h1>Welcome, {user?.name}!</h1>
      <div className="home-cards">
        <div className="home-card" onClick={() => navigate('/student/scan')}>
          <div className="card-icon">📷</div>
          <h2>Mark Attendance</h2>
          <p>Scan QR code or enter manually to mark your attendance</p>
        </div>
        <div className="home-card" onClick={() => navigate('/student/attendance')}>
          <div className="card-icon">📊</div>
          <h2>My Attendance</h2>
          <p>View your attendance records and statistics</p>
        </div>
      </div>
      <div className="student-info">
        <h3>Student Information</h3>
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Roll Number:</strong> {user?.roll_number}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        {user?.device_type && (
          <p><strong>Device:</strong> {user?.device_type} ({user?.os_version})</p>
        )}
      </div>
    </div>
  );
};

export default StudentHome;

