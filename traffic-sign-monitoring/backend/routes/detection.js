// ====================================
// backend/routes/detection.js
// ====================================
const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const detectionController = require('../controllers/detectionController');
const { validateImageUpload, validateHistoryQuery, validateObjectId } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Detection routes
router.post('/process', upload.single('image'), detectionController.processImage);
router.get('/history', detectionController.getDetectionHistory);
router.get('/stats', detectionController.getDetectionStats);
router.delete('/:id', detectionController.deleteDetection);
// Update routes with validation
router.post('/process', upload.single('image'), validateImageUpload, detectionController.processImage);
router.get('/history', validateHistoryQuery, detectionController.getDetectionHistory);
router.delete('/:id', validateObjectId, detectionController.deleteDetection);
module.exports = router;