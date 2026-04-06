import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './TeacherComponents.css';

const CreateSession = () => {
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    course_id: '',
    date: new Date().toISOString().split('T')[0],
    start_time: '09:00:00',
    end_time: '10:30:00',
    wifi_mac_address: 'AA:BB:CC:DD:EE:01',
    location_lat: '28.7041',
    location_long: '77.1025',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchCourses();
    const courseId = searchParams.get('courseId');
    if (courseId) {
      setFormData((prev) => ({ ...prev, course_id: courseId }));
    }
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses');
      setCourses(response.data.courses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Convert course_id to integer if it's a string
      const submitData = {
        ...formData,
        course_id: parseInt(formData.course_id),
        location_lat: parseFloat(formData.location_lat),
        location_long: parseFloat(formData.location_long),
      };

      console.log('Submitting session data:', submitData);
      const response = await axios.post('/api/sessions', submitData);
      console.log('Session created:', response.data);
      navigate(`/teacher/sessions/${response.data.session.session_id}`);
    } catch (error) {
      console.error('Error creating session:', error);
      console.error('Error response:', error.response?.data);
      
      console.error('Full error object:', error);
      console.error('Error response:', error.response);
      
      if (error.response?.data?.errors) {
        // Validation errors
        const validationErrors = error.response.data.errors.map(err => err.msg || err).join(', ');
        setError(`Validation error: ${validationErrors}`);
      } else if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else if (error.message) {
        setError(error.message);
      } else {
        setError('Failed to create session. Please check server console for details.');
      }
      
      // Show error in alert for visibility
      alert(`Error: ${error.response?.data?.error || error.message || 'Failed to create session'}`);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Create New Session</h1>
        <button onClick={() => navigate('/teacher/sessions')} className="btn btn-secondary">
          Back to Sessions
        </button>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              <span className="label-icon">📚</span> Course *
            </label>
            <select
              value={formData.course_id}
              onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
              required
              className="form-select"
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course.course_id} value={course.course_id}>
                  {course.course_name} ({course.course_code})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">📅</span> Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <span className="label-icon">⏰</span> Start Time *
              </label>
              <input
                type="time"
                value={formData.start_time.substring(0, 5)}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value + ':00' })}
                required
              />
            </div>
            <div className="form-group">
              <label>
                <span className="label-icon">⏰</span> End Time *
              </label>
              <input
                type="time"
                value={formData.end_time.substring(0, 5)}
                onChange={(e) => setFormData({ ...formData, end_time: e.target.value + ':00' })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>
              <span className="label-icon">📡</span> WiFi MAC Address *
            </label>
            <input
              type="text"
              value={formData.wifi_mac_address}
              onChange={(e) => setFormData({ ...formData, wifi_mac_address: e.target.value })}
              placeholder="AA:BB:CC:DD:EE:01"
              required
              pattern="([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})"
            />
            <small className="form-hint">Format: AA:BB:CC:DD:EE:01</small>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <span className="label-icon">📍</span> Latitude *
              </label>
              <input
                type="number"
                step="any"
                value={formData.location_lat}
                onChange={(e) => setFormData({ ...formData, location_lat: e.target.value })}
                placeholder="28.7041"
                required
              />
              <button 
                type="button" 
                className="btn-get-location"
                onClick={async () => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition((position) => {
                      setFormData(prev => ({
                        ...prev,
                        location_lat: position.coords.latitude.toFixed(6),
                        location_long: position.coords.longitude.toFixed(6)
                      }));
                    });
                  }
                }}
              >
                📍 Get Current Location
              </button>
            </div>
            <div className="form-group">
              <label>
                <span className="label-icon">📍</span> Longitude *
              </label>
              <input
                type="number"
                step="any"
                value={formData.location_long}
                onChange={(e) => setFormData({ ...formData, location_long: e.target.value })}
                placeholder="77.1025"
                required
              />
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Create Session</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/teacher/sessions')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSession;

