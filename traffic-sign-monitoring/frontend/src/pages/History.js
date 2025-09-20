// ====================================
// frontend/src/pages/History.js
// ====================================
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Pagination, Modal, Spinner, Alert } from 'react-bootstrap';
import { FaDownload, FaTrash, FaEye, FaFilter } from 'react-icons/fa';
import { detectionService, exportService } from '../services/api';
import Swal from 'sweetalert2';
import moment from 'moment';

const History = () => {
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    damaged_only: false,
    start_date: '',
    end_date: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedDetection, setSelectedDetection] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadDetections();
  }, [currentPage, filters]);

  const loadDetections = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: 10,
        ...filters
      };
      
      const response = await detectionService.getHistory(params);
      setDetections(response.data.detections);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      console.error('Error loading detections:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load detection history.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const viewDetection = (detection) => {
    setSelectedDetection(detection);
    setShowModal(true);
  };

  const deleteDetection = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This detection record will be permanently deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await detectionService.deleteDetection(id);
        Swal.fire('Deleted!', 'The detection record has been deleted.', 'success');
        loadDetections();
      } catch (error) {
        Swal.fire('Error!', 'Failed to delete the record.', 'error');
      }
    }
  };

  const exportToExcel = async () => {
    setExporting(true);
    try {
      const response = await exportService.exportToExcel(filters);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `traffic_sign_detections_${moment().format('YYYY-MM-DD')}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      Swal.fire({
        icon: 'success',
        title: 'Export Complete',
        text: 'Detection data has been exported to Excel file.'
      });
    } catch (error) {
      console.error('Export error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: 'Failed to export detection data.'
      });
    } finally {
      setExporting(false);
    }
  };

  const renderPagination = () => {
    const items = [];
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </Pagination.Item>
      );
    }

    return (
      <Pagination className="justify-content-center">
        <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
        <Pagination.Prev onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1} />
        {items}
        <Pagination.Next onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages} />
        <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} />
      </Pagination>
    );
  };

  return (
    <Container>
      <Row className="mb-4">
        <Col lg={12}>
          <div className="d-flex justify-content-between align-items-center">
            <h2>Detection History</h2>
            <Button 
              variant="success" 
              onClick={exportToExcel}
              disabled={exporting}
            >
              {exporting ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Exporting...
                </>
              ) : (
                <>
                  <FaDownload className="me-2" />
                  Export to Excel
                </>
              )}
            </Button>
          </div>
        </Col>
      </Row>

      {/* Filters */}
      <Row className="mb-4">
        <Col lg={12}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">
                <FaFilter className="me-2" />
                Filters
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={3}>
                  <Form.Check
                    type="checkbox"
                    name="damaged_only"
                    label="Show only damaged signs"
                    checked={filters.damaged_only}
                    onChange={handleFilterChange}
                  />
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>From Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="start_date"
                      value={filters.start_date}
                      onChange={handleFilterChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>To Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="end_date"
                      value={filters.end_date}
                      onChange={handleFilterChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={3} className="d-flex align-items-end">
                  <Button 
                    variant="outline-secondary" 
                    onClick={() => {
                      setFilters({ damaged_only: false, start_date: '', end_date: '' });
                      setCurrentPage(1);
                    }}
                  >
                    Clear Filters
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Detection Table */}
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Detection Records</h5>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <div className="text-center py-4">
                  <Spinner animation="border" />
                  <p className="mt-2">Loading detection history...</p>
                </div>
              ) : detections.length === 0 ? (
                <Alert variant="info" className="text-center">
                  No detection records found. Start by analyzing some traffic signs!
                </Alert>
              ) : (
                <>
                  <Table responsive striped hover>
                    <thead>
                      <tr>
                        <th>Date/Time</th>
                        <th>Image</th>
                        <th>Status</th>
                        <th>Confidence</th>
                        <th>Damage Type</th>
                        <th>Location</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detections.map((detection) => (
                        <tr key={detection._id}>
                          <td>
                            <small>
                              {moment(detection.createdAt).format('MMM DD, YYYY')}
                              <br />
                              {moment(detection.createdAt).format('HH:mm:ss')}
                            </small>
                          </td>
                          <td>
                            <img 
                              src={`http://localhost:5000/${detection.imagePath}`}
                              alt="Detection"
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                              className="rounded"
                            />
                          </td>
                          <td>
                            {detection.prediction.isDamaged ? (
                              <Badge bg="danger">Damaged</Badge>
                            ) : (
                              <Badge bg="success">OK</Badge>
                            )}
                          </td>
                          <td>
                            {(detection.prediction.confidence * 100).toFixed(1)}%
                          </td>
                          <td>
                            <span className="text-capitalize">
                              {detection.prediction.damageType}
                            </span>
                          </td>
                          <td>
                            <small title={detection.location.address}>
                              {detection.location.latitude.toFixed(4)}, {detection.location.longitude.toFixed(4)}
                            </small>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <Button 
                                variant="outline-primary" 
                                size="sm"
                                onClick={() => viewDetection(detection)}
                              >
                                <FaEye />
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={() => deleteDetection(detection._id)}
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>

                  {/* Pagination */}
                  {totalPages > 1 && renderPagination()}
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Detection Detail Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detection Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedDetection && (
            <Row>
              <Col md={6}>
                <img 
                  src={`http://localhost:5000/${selectedDetection.imagePath}`}
                  alt="Detection"
                  className="img-fluid rounded"
                />
              </Col>
              <Col md={6}>
                <h6>Detection Information</h6>
                <hr />
                <p><strong>Status:</strong> 
                  {selectedDetection.prediction.isDamaged ? (
                    <Badge bg="danger" className="ms-2">Damaged</Badge>
                  ) : (
                    <Badge bg="success" className="ms-2">OK</Badge>
                  )}
                </p>
                <p><strong>Confidence:</strong> {(selectedDetection.prediction.confidence * 100).toFixed(2)}%</p>
                <p><strong>Damage Type:</strong> <span className="text-capitalize">{selectedDetection.prediction.damageType}</span></p>
                <p><strong>Processing Time:</strong> {selectedDetection.processingTime}ms</p>
                <p><strong>Date:</strong> {moment(selectedDetection.createdAt).format('MMMM DD, YYYY HH:mm:ss')}</p>
                
                <h6 className="mt-4">Location Information</h6>
                <hr />
                <p><strong>Coordinates:</strong> {selectedDetection.location.latitude.toFixed(6)}, {selectedDetection.location.longitude.toFixed(6)}</p>
                <p><strong>Address:</strong> {selectedDetection.location.address || 'Not available'}</p>
                
                <h6 className="mt-4">Image Information</h6>
                <hr />
                <p><strong>Original Filename:</strong> {selectedDetection.originalFilename}</p>
                <p><strong>File Size:</strong> {selectedDetection.imageMetadata?.size ? (selectedDetection.imageMetadata.size / 1024).toFixed(1) + ' KB' : 'N/A'}</p>
                <p><strong>Dimensions:</strong> {selectedDetection.imageMetadata?.dimensions ? 
                  `${selectedDetection.imageMetadata.dimensions.width} x ${selectedDetection.imageMetadata.dimensions.height}` : 'N/A'}</p>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default History;