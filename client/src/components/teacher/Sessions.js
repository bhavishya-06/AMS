import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './TeacherComponents.css';

const Sessions = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('courseId');

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get('/api/sessions');
      console.log('Sessions response:', response.data);
      setSessions(response.data.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      console.error('Error details:', error.response?.data);
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Authentication error. Please log in again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading sessions...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Class Sessions</h1>
        <button onClick={() => navigate('/teacher/sessions/create' + (courseId ? `?courseId=${courseId}` : ''))} className="btn btn-primary">
          + Create Session
        </button>
      </div>

      <div className="sessions-list">
        {sessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h3>No sessions yet</h3>
            <p>Create your first session to start tracking attendance!</p>
            <button onClick={() => navigate('/teacher/sessions/create')} className="btn btn-primary">
              + Create Your First Session
            </button>
          </div>
        ) : (
          sessions.map((session) => {
            const sessionDate = new Date(session.date);
            const isToday = sessionDate.toDateString() === new Date().toDateString();
            const isPast = sessionDate < new Date();
            
            return (
              <div 
                key={session.session_id} 
                className={`session-card ${isToday ? 'today' : ''} ${isPast ? 'past' : ''}`}
                onClick={() => navigate(`/teacher/sessions/${session.session_id}`)}
              >
                <div className="session-header">
                  <div>
                    <h3>{session.course_name}</h3>
                    <span className="course-code">{session.course_code}</span>
                  </div>
                  {isToday && <span className="badge today-badge">Today</span>}
                  {isPast && <span className="badge past-badge">Past</span>}
                </div>
                <div className="session-details">
                  <div className="detail-item">
                    <span className="detail-icon">📅</span>
                    <span><strong>Date:</strong> {sessionDate.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">⏰</span>
                    <span><strong>Time:</strong> {session.start_time.substring(0, 5)} - {session.end_time.substring(0, 5)}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Sessions;

