import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import './TeacherComponents.css';

const SessionDetail = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchSession();
    fetchAttendance();
  }, [sessionId]);

  useEffect(() => {
    if (qrCode) {
      console.log('QR Code state updated:', {
        hasQrData: !!qrCode.qrData,
        hasQrCode: !!qrCode.qrCode,
        qrData: qrCode.qrData,
        expiryTime: qrCode.expiryTime
      });
    }
  }, [qrCode]);

  const fetchSession = async () => {
    try {
      const response = await axios.get(`/api/sessions/${sessionId}`);
      setSession(response.data.session);
    } catch (error) {
      console.error('Error fetching session:', error);
      setError('Failed to load session');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      const response = await axios.get(`/api/sessions/${sessionId}/attendance`);
      setAttendance(response.data.attendance);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const generateQR = async () => {
    try {
      setError('');
      setQrCode(null); // Clear previous QR code
      setGenerating(true);
      console.log('Generating QR for session:', sessionId);
      const response = await axios.post(`/api/sessions/${sessionId}/generate-qr`);
      console.log('QR code generated:', response.data);
      console.log('QR Data:', response.data.qrData);
      console.log('QR Code Image:', response.data.qrCode);
      
      // Check if response has the expected data
      if (response.data) {
        console.log('Response data structure:', Object.keys(response.data));
        console.log('qrData exists:', !!response.data.qrData);
        console.log('qrCode exists:', !!response.data.qrCode);
        
        if (response.data.qrData || response.data.qrCode) {
          setQrCode(response.data);
          setError(''); // Clear any previous errors
          console.log('QR code state set successfully');
        } else {
          throw new Error('Invalid QR code response from server. Missing both qrData and qrCode fields.');
        }
      } else {
        throw new Error('Invalid QR code response from server. No data received.');
      }
    } catch (error) {
      console.error('Error generating QR:', error);
      console.error('Error response:', error.response?.data);
      console.error('Full error:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Failed to generate QR code';
      setError(errorMessage);
      setQrCode(null);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading session...</div>;
  }

  if (error && !session) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Session Details</h1>
        <button onClick={() => navigate('/teacher/sessions')} className="btn btn-secondary">
          Back to Sessions
        </button>
      </div>

      {session && (
        <div className="session-detail-card">
          <h2>{session.course_name}</h2>
          <p className="course-code">{session.course_code}</p>
          <div className="session-info">
            <p><strong>Date:</strong> {new Date(session.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> {session.start_time.substring(0, 5)} - {session.end_time.substring(0, 5)}</p>
            <p><strong>Location:</strong> {session.location_lat}, {session.location_long}</p>
            <p><strong>WiFi MAC:</strong> {session.wifi_mac_address}</p>
          </div>

          <div className="qr-section">
            <button 
              onClick={generateQR} 
              className="btn btn-primary"
              disabled={generating || loading}
            >
              {generating ? '⏳ Generating QR Code...' : '🔳 Generate QR Code'}
            </button>
            
            {error && (
              <div className="error-message" style={{ marginTop: '1rem' }}>
                {error}
              </div>
            )}

            {qrCode && (qrCode.qrData || qrCode.qrCode) && (
              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <div style={{ 
                  display: 'inline-block', 
                  padding: '20px', 
                  background: 'white', 
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  marginBottom: '20px'
                }}>
                  {qrCode.qrData ? (
                    <QRCodeSVG 
                      value={qrCode.qrData} 
                      size={256}
                      level="H"
                      includeMargin={true}
                      style={{ display: 'block', margin: '0 auto' }}
                    />
                  ) : qrCode.qrCode ? (
                    <img 
                      src={qrCode.qrCode} 
                      alt="QR Code" 
                      style={{ 
                        width: '256px', 
                        height: '256px', 
                        display: 'block',
                        margin: '0 auto'
                      }}
                      onError={(e) => {
                        console.error('Error loading QR code image');
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div style={{ padding: '20px', color: '#666' }}>
                      ⚠️ QR Code not available. Check console for details.
                    </div>
                  )}
                </div>
                <p style={{ marginTop: '15px', color: '#666', fontSize: '0.95rem', fontWeight: '500' }}>
                  ⏰ Expires at: {new Date(qrCode.expiryTime).toLocaleString()}
                </p>
                <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px', textAlign: 'left' }}>
                  <h4 style={{ marginBottom: '10px', color: '#333' }}>📋 Manual Entry Code (For Students)</h4>
                  <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
                    Share this code with students who need to enter QR code manually:
                  </p>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', background: 'white', padding: '10px', borderRadius: '5px', border: '1px solid #ddd' }}>
                    <code style={{ color: '#333', wordBreak: 'break-all', flex: 1 }}>
                      {qrCode.qrData || JSON.stringify(qrCode)}
                    </code>
                    {qrCode.qrData && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(qrCode.qrData);
                          alert('QR Code data copied to clipboard!');
                        }}
                        className="btn btn-primary"
                        style={{ marginLeft: 'auto', padding: '5px 15px', fontSize: '14px', whiteSpace: 'nowrap' }}
                      >
                        📋 Copy
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: '11px', color: '#999', marginTop: '10px', marginBottom: 0 }}>
                    Students can paste this in the "Or Enter QR Code Manually" option
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="attendance-section">
            <h3>Attendance ({attendance.length})</h3>
            {attendance.length === 0 ? (
              <p>No attendance marked yet.</p>
            ) : (
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Roll Number</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record) => (
                    <tr key={record.attendance_id}>
                      <td>{record.name}</td>
                      <td>{record.roll_number}</td>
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
      )}
    </div>
  );
};

export default SessionDetail;

