// ====================================
// frontend/src/pages/Home.js
// ====================================
import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaCamera, FaChartBar, FaDownload } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <Container>
      {/* Hero Section */}
      <Row className="mb-5">
        <Col lg={12} className="text-center">
          <h1 className="display-4 mb-4">
            Traffic Sign Damage Detection System
          </h1>
          <p className="lead mb-4">
            Automatically detect and monitor damaged traffic signs using AI technology.
            Help authorities maintain road safety infrastructure efficiently.
          </p>
          {!user ? (
            <div>
              <Button as={Link} to="/register" variant="primary" size="lg" className="me-3">
                Get Started
              </Button>
              <Button as={Link} to="/login" variant="outline-primary" size="lg">
                Login
              </Button>
            </div>
          ) : (
            <Button as={Link} to="/dashboard" variant="primary" size="lg">
              Go to Dashboard
            </Button>
          )}
        </Col>
      </Row>

      {/* Features Section */}
      <Row className="mb-5">
        <Col lg={12}>
          <h2 className="text-center mb-5">Key Features</h2>
        </Col>
        
        <Col md={6} lg={3} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <FaCamera size={48} className="text-primary mb-3" />
              <Card.Title>Real-time Detection</Card.Title>
              <Card.Text>
                Upload images or use live camera to detect damaged traffic signs instantly.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <FaShieldAlt size={48} className="text-success mb-3" />
              <Card.Title>AI-Powered Analysis</Card.Title>
              <Card.Text>
                Advanced machine learning models trained to identify various types of damage.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <FaChartBar size={48} className="text-info mb-3" />
              <Card.Title>History Tracking</Card.Title>
              <Card.Text>
                Track all detections with GPS location and timestamp for comprehensive monitoring.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} lg={3} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body>
              <FaDownload size={48} className="text-warning mb-3" />
              <Card.Title>Export Reports</Card.Title>
              <Card.Text>
                Generate Excel reports for authorities to take action on damaged signs.
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* How it Works Section */}
      <Row className="mb-5">
        <Col lg={12}>
          <h2 className="text-center mb-5">How It Works</h2>
        </Col>
        
        <Col lg={4} className="mb-4">
          <div className="text-center">
            <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                 style={{ width: '60px', height: '60px', fontSize: '24px' }}>
              1
            </div>
            <h5>Capture Image</h5>
            <p>Take a photo of a traffic sign using your device camera or upload an existing image.</p>
          </div>
        </Col>
        
        <Col lg={4} className="mb-4">
          <div className="text-center">
            <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                 style={{ width: '60px', height: '60px', fontSize: '24px' }}>
              2
            </div>
            <h5>AI Analysis</h5>
            <p>Our AI model analyzes the image to detect damage, fading, graffiti, or other issues.</p>
          </div>
        </Col>
        
        <Col lg={4} className="mb-4">
          <div className="text-center">
            <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                 style={{ width: '60px', height: '60px', fontSize: '24px' }}>
              3
            </div>
            <h5>Report Generation</h5>
            <p>Results are saved with GPS location and can be exported for maintenance scheduling.</p>
          </div>
        </Col>
      </Row>

      {/* Stats Section */}
      <Row className="mb-5 bg-light p-4 rounded">
        <Col lg={12}>
          <h2 className="text-center mb-4">System Impact</h2>
        </Col>
        
        <Col md={4} className="text-center mb-3">
          <h3 className="text-primary">95%</h3>
          <p>Detection Accuracy</p>
        </Col>
        
        <Col md={4} className="text-center mb-3">
          <h3 className="text-success">50%</h3>
          <p>Faster Than Manual Inspection</p>
        </Col>
        
        <Col md={4} className="text-center mb-3">
          <h3 className="text-info">24/7</h3>
          <p>Continuous Monitoring</p>
        </Col>
      </Row>
    </Container>
  );
};

export default Home;