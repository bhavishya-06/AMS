import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import './StudentComponents.css';

const MyAttendance = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [attendance, setAttendance] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
    fetchStatistics();
    
    // Refresh attendance when component is focused or route changes
    const handleFocus = () => {
      fetchAttendance();
      fetchStatistics();
    };
    
    window.addEventListener('focus', handleFocus);
    
    // Also refresh when location changes (user navigates here)
    const timer = setTimeout(() => {
      fetchAttendance();
      fetchStatistics();
    }, 500);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      clearTimeout(timer);
    };
  }, [location]);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get('/api/attendance/my-attendance');
      setAttendance(response.data.attendance);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('/api/attendance/my-statistics');
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading attendance...</div>;
  }

  return (
    <div className="my-attendance">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>My Attendance</h1>
        <button 
          onClick={() => {
            setLoading(true);
            fetchAttendance();
            fetchStatistics();
          }}
          className="btn btn-primary"
          disabled={loading}
        >
          🔄 Refresh
        </button>
      </div>

      {statistics && (
        <div className="stats-card">
          <h2>Statistics</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{statistics.total_sessions || 0}</div>
              <div className="stat-label">Total Sessions</div>
            </div>
            <div className="stat-item">
              <div className="stat-value present">{statistics.present || 0}</div>
              <div className="stat-label">Present</div>
            </div>
            <div className="stat-item">
              <div className="stat-value late">{statistics.late || 0}</div>
              <div className="stat-label">Late</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{statistics.attendance_rate || 0}%</div>
              <div className="stat-label">Attendance Rate</div>
            </div>
          </div>
        </div>
      )}

      <div className="attendance-list">
        <h2>Attendance Records</h2>
        {attendance.length === 0 ? (
          <p>No attendance records found.</p>
        ) : (
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Course</th>
                <th>Time</th>
                <th>Status</th>
                <th>Marked At</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((record) => (
                <tr key={record.attendance_id}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>
                    <strong>{record.course_name}</strong>
                    <br />
                    <span className="course-code">{record.course_code}</span>
                  </td>
                  <td>{record.start_time.substring(0, 5)} - {record.end_time.substring(0, 5)}</td>
                  <td>
                    <span className={`status-badge status-${record.status}`}>
                      {record.status}
                    </span>
                  </td>
                  <td>{new Date(record.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default MyAttendance;

