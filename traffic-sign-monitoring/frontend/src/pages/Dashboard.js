// ====================================
// frontend/src/pages/Dashboard.js
// ====================================
import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Spinner } from 'react-bootstrap';
import Webcam from 'react-webcam';
import { FaCamera, FaUpload, FaMapMarkerAlt, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { detectionService } from '../services/api';
import Swal from 'sweetalert2';

const Dashboard = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await detectionService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          
          // Reverse geocoding to get address (optional)
          reverseGeocode(latitude, longitude);
          setLocationLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationLoading(false);
          Swal.fire({
            icon: 'warning',
            title: 'Location Access Denied',
            text: 'Please enable location access for better results.',
          });
        }
      );
    } else {
      setLocationLoading(false);
      Swal.fire({
        icon: 'error',
        title: 'Location Not Supported',
        text: 'Geolocation is not supported by this browser.',
      });
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      // Using a free geocoding service (in production, use a proper API key)
      const response = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=YOUR_API_KEY`
      );
      const data = await response.json();
      
      if (data.results && data.results[0]) {
        setLocation(prev => ({
          ...prev,
          address: data.results[0].formatted
        }));
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      // Set a default address if geocoding fails
      setLocation(prev => ({
        ...prev,
        address: `Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`
      }));
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    
    // Convert base64 to blob
    fetch(imageSrc)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        setSelectedFile(file);
        setShowCamera(false);
      });
  };

  const processImage = async () => {
    if (!selectedFile) {
      Swal.fire({
        icon: 'warning',
        title: 'No Image Selected',
        text: 'Please select an image or take a photo first.',
      });
      return;
    }

    if (!location) {
      Swal.fire({
        icon: 'warning',
        title: 'Location Required',
        text: 'Please enable location access to proceed.',
      });
      return;
    }

    setProcessing(true);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('latitude', location.latitude);
      formData.append('longitude', location.longitude);
      formData.append('address', location.address || '');

      const response = await detectionService.processImage(formData);
      const result = response.data;

      setLastResult(result);
      
      // Show result dialog
      const isDamaged = result.detection.prediction.isDamaged;
      
      Swal.fire({
        icon: isDamaged ? 'warning' : 'success',
        title: isDamaged ? '⚠️ Damage Detected!' : '✅ Sign OK',
        html: `
          <div class="text-left">
            <p><strong>Confidence:</strong> ${(result.detection.prediction.confidence * 100).toFixed(1)}%</p>
            <p><strong>Damage Type:</strong> ${result.detection.prediction.damageType}</p>
            <p><strong>Location:</strong> ${location.address || 'Unknown'}</p>
            <p><strong>Processing Time:</strong> ${result.detection.processingTime}ms</p>
          </div>
        `,
        showConfirmButton: true,
        confirmButtonText: 'OK'
      });

      // Refresh stats
      loadStats();
      
      // Clear selected file
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

    } catch (error) {
      console.error('Processing error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Processing Failed',
        text: error.response?.data?.message || 'An error occurred while processing the image.',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Container>
      <Row>
        <Col lg={8}>
          {/* Main Detection Panel */}
          <Card className="mb-4">
            <Card.Header>
              <h4 className="mb-0">Traffic Sign Detection</h4>
            </Card.Header>
            <Card.Body>
              {/* Location Section */}
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6><FaMapMarkerAlt className="me-2" />GPS Location</h6>
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                  >
                    {locationLoading ? <Spinner size="sm" /> : 'Get Location'}
                  </Button>
                </div>
                
                {location ? (
                  <Alert variant="success" className="py-2">
                    <small>
                      📍 {location.address || `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`}
                    </small>
                  </Alert>
                ) : (
                  <Alert variant="warning" className="py-2">
                    <small>⚠️ Location access required for damage reporting</small>
                  </Alert>
                )}
              </div>

              {/* Image Input Section */}
              <Row className="mb-4">
                <Col md={6}>
                  <div className="d-grid">
                    <Button 
                      variant="outline-primary" 
                      onClick={() => setShowCamera(!showCamera)}
                      className="py-3"
                    >
                      <FaCamera className="me-2" />
                      {showCamera ? 'Close Camera' : 'Use Camera'}
                    </Button>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="d-grid">
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => fileInputRef.current?.click()}
                      className="py-3"
                    >
                      <FaUpload className="me-2" />
                      Upload Image
                    </Button>
                    <Form.Control
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                  </div>
                </Col>
              </Row>

              {/* Camera Section */}
              {showCamera && (
                <div className="text-center mb-4">
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="img-fluid rounded"
                    style={{ maxWidth: '100%', maxHeight: '400px' }}
                  />
                  <div className="mt-2">
                    <Button variant="success" onClick={capturePhoto}>
                      Capture Photo
                    </Button>
                  </div>
                </div>
              )}

              {/* Selected File Preview */}
              {selectedFile && (
                <div className="text-center mb-4">
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="Selected"
                    className="img-fluid rounded"
                    style={{ maxWidth: '100%', maxHeight: '300px' }}
                  />
                  <div className="mt-2">
                    <small className="text-muted">
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </small>
                  </div>
                </div>
              )}

              {/* Process Button */}
              <div className="d-grid">
                <Button 
                  variant="primary" 
                  size="lg" 
                  onClick={processImage}
                  disabled={processing || !selectedFile || !location}
                >
                  {processing ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Processing Image...
                    </>
                  ) : (
                    'Analyze Traffic Sign'
                  )}
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* Last Result */}
          {lastResult && (
            <Card className="mb-4">
              <Card.Header>
                <h5 className="mb-0">Last Detection Result</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <div className="text-center">
                      {lastResult.detection.prediction.isDamaged ? (
                        <FaExclamationTriangle size={48} className="text-warning mb-2" />
                      ) : (
                        <FaCheckCircle size={48} className="text-success mb-2" />
                      )}
                      <h6>
                        {lastResult.detection.prediction.isDamaged ? 'Damage Detected' : 'Sign OK'}
                      </h6>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div>
                      <p><strong>Confidence:</strong> {(lastResult.detection.prediction.confidence * 100).toFixed(1)}%</p>
                      <p><strong>Damage Type:</strong> {lastResult.detection.prediction.damageType}</p>
                      <p><strong>Processing Time:</strong> {lastResult.detection.processingTime}ms</p>
                      <p><strong>Timestamp:</strong> {new Date(lastResult.detection.createdAt).toLocaleString()}</p>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}
        </Col>

        <Col lg={4}>
          {/* Statistics Panel */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Detection Statistics</h5>
            </Card.Header>
            <Card.Body>
              {stats ? (
                <div>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Total Detections:</span>
                      <Badge bg="primary">{stats.totalDetections}</Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Damaged Signs:</span>
                      <Badge bg="danger">{stats.damagedCount}</Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Undamaged Signs:</span>
                      <Badge bg="success">{stats.undamagedCount}</Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Damage Rate:</span>
                      <Badge bg="warning">{stats.damageRate.toFixed(1)}%</Badge>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Avg Confidence:</span>
                      <Badge bg="info">{(stats.avgConfidence * 100).toFixed(1)}%</Badge>
                    </div>
                  </div>
                  
                  <div>
                    <div className="d-flex justify-content-between">
                      <span>Avg Processing:</span>
                      <Badge bg="secondary">{stats.avgProcessingTime.toFixed(0)}ms</Badge>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <Spinner animation="border" size="sm" />
                  <p className="mt-2 mb-0">Loading statistics...</p>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Quick Actions */}
          <Card>
            <Card.Header>
              <h5 className="mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button variant="outline-primary" href="/history">
                  View Detection History
                </Button>
                <Button variant="outline-success" onClick={() => window.location.reload()}>
                  Refresh Dashboard
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;