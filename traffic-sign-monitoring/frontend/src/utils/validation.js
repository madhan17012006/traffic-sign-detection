// ====================================
// frontend/src/utils/validation.js
// ====================================
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  return usernameRegex.test(username);
};

export const validateFile = (file) => {
  if (!file) return { isValid: false, error: 'No file selected' };
  
  if (file.size > FILE_CONSTRAINTS.MAX_SIZE) {
    return { isValid: false, error: 'File size exceeds 10MB limit' };
  }
  
  if (!FILE_CONSTRAINTS.ALLOWED_TYPES.includes(file.type)) {
    return { isValid: false, error: 'Please select a valid image file (JPEG, PNG, BMP)' };
  }
  
  return { isValid: true };
};

export const validateCoordinates = (latitude, longitude) => {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  
  if (isNaN(lat) || isNaN(lng)) {
    return { isValid: false, error: 'Invalid coordinates' };
  }
  
  if (lat < -90 || lat > 90) {
    return { isValid: false, error: 'Latitude must be between -90 and 90' };
  }
  
  if (lng < -180 || lng > 180) {
    return { isValid: false, error: 'Longitude must be between -180 and 180' };
  }
  
  return { isValid: true };
};