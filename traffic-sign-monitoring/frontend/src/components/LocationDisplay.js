// ====================================
// frontend/src/components/LocationDisplay.js - Location Display Component
// ====================================
import React from 'react';
import { Alert, Button, Spinner } from 'react-bootstrap';
import { FaMapMarkerAlt, FaRedo } from 'react-icons/fa';

const LocationDisplay = ({ location, loading, error, onRefresh }) => {
  if (loading) {
    return (
      <Alert variant="info" className="d-flex align-items-center">
        <Spinner size="sm" className="me-2" />
        Getting your location...
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert variant="warning" className="d-flex justify-content-between align-items-center">
        <span>⚠️ {error}</span>
        {onRefresh && (
          <Button variant="outline-warning" size="sm" onClick={onRefresh}>
            <FaRedo />
          </Button>
        )}
      </Alert>
    );
  }

  if (location) {
    return (
      <Alert variant="success" className="d-flex justify-content-between align-items-center">
        <div>
          <FaMapMarkerAlt className="me-2" />
          <small>
            {location.address || `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`}
          </small>
        </div>
        {onRefresh && (
          <Button variant="outline-success" size="sm" onClick={onRefresh}>
            <FaRedo />
          </Button>
        )}
      </Alert>
    );
  }

  return (
    <Alert variant="warning">
      ⚠️ Location access required for damage reporting
      {onRefresh && (
        <Button variant="link" className="p-0 ms-2" onClick={onRefresh}>
          Enable Location
        </Button>
      )}
    </Alert>
  );
};

export default LocationDisplay;

// ====================================
// frontend/src/utils/imageUtils.js - Image Utility Functions
// ====================================
export const validateImageFile = (file) => {
  const maxSize = parseInt(process.env.REACT_APP_MAX_FILE_SIZE) || 10485760; // 10MB
  const allowedTypes = (process.env.REACT_APP_SUPPORTED_FORMATS || 'image/jpeg,image/png,image/jpg').split(',');

  if (!file) {
    return { isValid: false, error: 'No file selected' };
  }

  if (file.size > maxSize) {
    return { isValid: false, error: `File size exceeds ${(maxSize / 1024 / 1024).toFixed(1)}MB limit` };
  }

  if (!allowedTypes.includes(file.type)) {
    return { isValid: false, error: 'Please select a valid image file (JPEG, PNG)' };
  }

  return { isValid: true };
};

export const resizeImage = (file, maxWidth = 1024, maxHeight = 1024, quality = 0.8) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(resolve, file.type, quality);
    };

    img.src = URL.createObjectURL(file);
  });
};

export const getImageDimensions = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};