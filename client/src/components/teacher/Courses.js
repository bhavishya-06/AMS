import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TeacherComponents.css';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ course_name: '', course_code: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses');
      console.log('Courses response:', response.data);
      setCourses(response.data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      console.error('Error details:', error.response?.data);
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Authentication error. Please log in again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await axios.post('/api/courses', formData);
      setShowModal(false);
      setFormData({ course_name: '', course_code: '' });
      fetchCourses();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create course');
    }
  };

  if (loading) {
    return <div className="loading">Loading courses...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Courses</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          + Create Course
        </button>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Course</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Course Name</label>
                <input
                  type="text"
                  value={formData.course_name}
                  onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Course Code</label>
                <input
                  type="text"
                  value={formData.course_code}
                  onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                  required
                />
              </div>
              {error && <div className="error-message">{error}</div>}
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">Create</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="cards-grid">
        {courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No courses yet</h3>
            <p>Create your first course to start managing attendance!</p>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              + Create Your First Course
            </button>
          </div>
        ) : (
          courses.map((course) => (
            <div key={course.course_id} className="card course-card" onClick={() => navigate(`/teacher/sessions?courseId=${course.course_id}`)}>
              <div className="card-header">
                <h3>{course.course_name}</h3>
                <span className="course-code">{course.course_code}</span>
              </div>
              <div className="card-actions">
                <button 
                  className="btn btn-primary" 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    navigate(`/teacher/sessions/create?courseId=${course.course_id}`); 
                  }}
                >
                  ➕ Create Session
                </button>
                <button 
                  className="btn btn-outline" 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    navigate(`/teacher/sessions?courseId=${course.course_id}`); 
                  }}
                >
                  👁️ View Sessions
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Courses;

