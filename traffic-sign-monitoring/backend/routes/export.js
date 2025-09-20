// ====================================
// backend/routes/export.js
// ====================================
const express = require('express');
const auth = require('../middleware/auth');
const exportController = require('../controllers/exportController');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Export routes
router.get('/excel', exportController.exportToExcel);
router.get('/pdf', exportController.exportToPDF);
// Add validation import
const { validateExportQuery } = require('../middleware/validation');

// Update routes
router.get('/excel', validateExportQuery, exportController.exportToExcel);
router.get('/pdf', validateExportQuery, exportController.exportToPDF);
module.exports = router;