import React, { useState, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './StudentComponents.css';

const ScanQR = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [manualEntry, setManualEntry] = useState(false);
  const [manualQrData, setManualQrData] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    return () => {
      if (qrCode) {
        qrCode.stop().catch(() => {}); // Ignore errors during cleanup
      }
    };
  }, [qrCode]);

  const startScan = async () => {
    try {
      setMessage('Initializing camera...');
      setScanning(true);
      setQrCode(null); // Clear any old instance

      await new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 50; // ~1 second max wait
        const checkElement = () => {
          attempts++;
          const readerElement = document.getElementById('reader');
          if (readerElement) {
            resolve();
          } else if (attempts >= maxAttempts) {
            reject(new Error('Camera container took too long to appear. Please try again.'));
          } else {
            requestAnimationFrame(checkElement);
          }
        };
        requestAnimationFrame(checkElement);
      });

      const readerElement = document.getElementById('reader');
      if (!readerElement) {
        setScanning(false);
        throw new Error('Camera container not found. Please refresh the page.');
      }

      const html5QrCode = new Html5Qrcode('reader');

      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          async (decodedText) => {
            // Stop scanning immediately when QR is detected
            try {
              await html5QrCode.stop();
              setQrCode(null);
              setScanning(false);
              // Clear the reader element
              const readerElement = document.getElementById('reader');
              if (readerElement) {
                readerElement.innerHTML = '';
              }
            } catch (stopError) {
              console.log('Error stopping scanner:', stopError);
            }
            // Process the QR code (don't await - let it process in background)
            handleQRScan(decodedText).catch(err => {
              console.error('Error in handleQRScan:', err);
            });
          },
          (errorMessage) => {
            // Ignore scan errors (camera noise, etc.)
            if (!isProcessing) {
              // Only log if not already processing
            }
          }
        );
      } catch (envError) {
        // Fallback to user-facing camera
        try {
          await html5QrCode.start(
            { facingMode: 'user' },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
              aspectRatio: 1.0,
            },
            async (decodedText) => {
              // Stop scanning immediately when QR is detected
              try {
                await html5QrCode.stop();
                setQrCode(null);
                setScanning(false);
                // Clear the reader element
                const readerElement = document.getElementById('reader');
                if (readerElement) {
                  readerElement.innerHTML = '';
                }
              } catch (stopError) {
                console.log('Error stopping scanner:', stopError);
              }
              // Process the QR code (don't await - let it process in background)
              handleQRScan(decodedText).catch(err => {
                console.error('Error in handleQRScan:', err);
              });
            },
            (errorMessage) => {
              // Ignore scan errors
            }
          );
        } catch (userError) {
          throw userError;
        }
      }

      setQrCode(html5QrCode);
      setMessage('');
    } catch (error) {
      console.error('Error starting scan:', error);
      let errorMessage = 'Failed to start camera. ';
      if (error.name === 'NotAllowedError' || error.message.includes('permission')) {
        errorMessage += 'Please allow camera access and try again.';
      } else if (error.name === 'NotFoundError' || error.message.includes('camera')) {
        errorMessage += 'No camera found. Please use manual entry option.';
      } else if (error.message.includes('NotReadableError') || error.message.includes('in use')) {
        errorMessage += 'Camera is already in use. Please close other applications using the camera.';
      } else {
        errorMessage += error.message || 'Please try manual entry or refresh the page.';
      }
      setMessage(errorMessage);
      setMessageType('error');
      setScanning(false);
      setQrCode(null);
      try {
        const readerElement = document.getElementById('reader');
        if (readerElement) {
          readerElement.innerHTML = '';
        }
      } catch (cleanupError) {
        console.log('Cleanup error (non-critical):', cleanupError);
      }
    }
  };

  const stopScan = async () => {
    try {
      if (qrCode) {
        try {
          await qrCode.stop();
        } catch (stopError) {
          console.log('Error stopping camera (may already be stopped):', stopError);
        }
        setQrCode(null);
      }
      setScanning(false);
      setMessage('');
    } catch (error) {
      console.error('Error in stopScan:', error);
      setScanning(false);
      setQrCode(null);
      setMessage('');
    }
  };

  const handleQRScan = async (qrDataString) => {
    // Prevent multiple simultaneous scans
    if (isProcessing) {
      console.log('Already processing QR code, ignoring...');
      return;
    }

    setIsProcessing(true);
    
    try {
      setMessage('🔄 Processing QR code...');
      setMessageType('info');
      setSuccess(false);

      console.log('QR Code scanned:', qrDataString);

      // Calculate hash from QR data using Web Crypto API
      let qrDataHash;
      try {
        // Try to parse as JSON first (for QR data structure)
        const qrData = JSON.parse(qrDataString);
        console.log('QR Data parsed:', qrData);
        const encoder = new TextEncoder();
        const data = encoder.encode(qrDataString);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        qrDataHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        console.log('QR Hash calculated:', qrDataHash);
      } catch (e) {
        // If already a hash or invalid JSON, use directly
        console.log('Using QR data as hash directly');
        qrDataHash = qrDataString;
      }

      // Get user location (if available) - optional, won't block attendance if unavailable
      let userLat = null;
      let userLong = null;
      
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 3000,
              enableHighAccuracy: false,
            });
          });
          userLat = position.coords.latitude;
          userLong = position.coords.longitude;
          console.log('Location obtained:', userLat, userLong);
        } catch (error) {
          console.log('Location not available (attendance will still work):', error);
        }
      }

      // Get IP address (simulated - in production, get from request)
      const ipAddress = '127.0.0.1';

      console.log('Sending attendance request...');
      // Mark attendance
      const response = await axios.post('/api/attendance/mark', {
        qr_data_hash: qrDataHash,
        ip_address: ipAddress,
        user_lat: userLat,
        user_long: userLong,
      });

      console.log('Attendance response:', response.data);

      // Success!
      setSuccess(true);
      const statusText = response.data.status === 'present' ? '✅ Present' : response.data.status === 'late' ? '⏰ Late' : '✅ Marked';
      setMessage(`✅ Attendance marked successfully! Status: ${statusText}`);
      setMessageType('success');
      
      // Clear any scanning state
      setScanning(false);
      if (qrCode) {
        try {
          await qrCode.stop();
        } catch (e) {
          // Ignore
        }
        setQrCode(null);
      }

      // Optionally redirect to attendance page after 2 seconds
      setTimeout(() => {
        // Show success message persists
      }, 2000);

    } catch (error) {
      console.error('Error marking attendance:', error);
      console.error('Error response:', error.response?.data);
      
      const errorMessage = error.response?.data?.error 
        || error.response?.data?.details?.[0] 
        || error.message 
        || 'Failed to mark attendance';
      
      setMessage(`❌ Error: ${errorMessage}`);
      setMessageType('error');
      setSuccess(false);
      
      // Don't stop scanning on error - allow retry
      // But reset processing flag
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualQrData.trim()) {
      setMessage('Please enter QR code data');
      setMessageType('error');
      return;
    }
    if (isProcessing) {
      return; // Prevent multiple submissions
    }
    await handleQRScan(manualQrData.trim());
  };

  return (
    <div className="scan-qr-container">
      <h1>Mark Attendance</h1>
      
      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}

      <div className="scan-section">
        {success && (
          <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            <div className="message success" style={{ fontSize: '1.1rem', padding: '1.5rem' }}>
              {message}
              <div style={{ marginTop: '1rem' }}>
                <button 
                  onClick={() => navigate('/student/attendance')}
                  className="btn btn-primary"
                  style={{ marginRight: '0.5rem' }}
                >
                  📊 View My Attendance
                </button>
                <button 
                  onClick={() => {
                    setSuccess(false);
                    setMessage('');
                    setMessageType('');
                    setManualQrData('');
                  }} 
                  className="btn btn-secondary"
                >
                  Scan Another QR Code
                </button>
              </div>
            </div>
          </div>
        )}
        
        {!scanning && !manualEntry && !success && (
          <div className="scan-options">
            <button onClick={startScan} className="btn btn-primary btn-large" disabled={isProcessing}>
              {isProcessing ? '⏳ Processing...' : '📷 Start Scanning QR Code'}
            </button>
            <button onClick={() => setManualEntry(true)} className="btn btn-secondary btn-large" disabled={isProcessing}>
              ✏️ Or Enter QR Code Manually
            </button>
          </div>
        )}

        {scanning && (
          <div>
            <div id="reader" style={{ width: '100%', maxWidth: '500px', margin: '0 auto' }}></div>
            {isProcessing && (
              <div className="message info" style={{ marginTop: '1rem' }}>
                🔄 Processing QR code...
              </div>
            )}
            {!isProcessing && (
              <button onClick={stopScan} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
                Stop Scanning
              </button>
            )}
          </div>
        )}

        {manualEntry && !scanning && (
          <div className="manual-entry">
            <h3>Manual Entry</h3>
            <form onSubmit={handleManualSubmit}>
              <div className="form-group">
                <label>QR Code Data</label>
                <textarea
                  value={manualQrData}
                  onChange={(e) => setManualQrData(e.target.value)}
                  placeholder="Paste QR code data here"
                  rows="4"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Submit Attendance
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setManualEntry(false);
                    setManualQrData('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScanQR;

