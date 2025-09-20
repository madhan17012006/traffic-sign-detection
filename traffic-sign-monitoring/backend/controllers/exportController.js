const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const path = require('path');
const Detection = require('../models/Detection');

const exportToExcel = async (req, res) => {
  try {
    const { start_date, end_date, damaged_only = false } = req.query;
    
    // Build filter
    let filter = { userId: req.user._id };
    
    if (damaged_only === 'true') {
      filter['prediction.isDamaged'] = true;
    }
    
    if (start_date && end_date) {
      filter.createdAt = {
        $gte: new Date(start_date),
        $lte: new Date(end_date)
      };
    }

    // Fetch detection data
    const detections = await Detection.find(filter)
      .sort({ createdAt: -1 })
      .populate('userId', 'username email');

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Traffic Sign Detections');

    // Define columns
    worksheet.columns = [
      { header: 'Detection ID', key: 'id', width: 25 },
      { header: 'Date/Time', key: 'timestamp', width: 20 },
      { header: 'User', key: 'username', width: 15 },
      { header: 'Image Filename', key: 'filename', width: 30 },
      { header: 'Is Damaged', key: 'isDamaged', width: 12 },
      { header: 'Confidence', key: 'confidence', width: 12 },
      { header: 'Damage Type', key: 'damageType', width: 15 },
      { header: 'Latitude', key: 'latitude', width: 12 },
      { header: 'Longitude', key: 'longitude', width: 12 },
      { header: 'Address', key: 'address', width: 40 },
      { header: 'Processing Time (ms)', key: 'processingTime', width: 18 },
      { header: 'Image Size (bytes)', key: 'imageSize', width: 18 }
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Add data rows
    detections.forEach(detection => {
      worksheet.addRow({
        id: detection._id.toString(),
        timestamp: detection.createdAt.toLocaleString(),
        username: detection.userId.username,
        filename: detection.originalFilename,
        isDamaged: detection.prediction.isDamaged ? 'YES' : 'NO',
        confidence: (detection.prediction.confidence * 100).toFixed(2) + '%',
        damageType: detection.prediction.damageType || 'N/A',
        latitude: detection.location.latitude,
        longitude: detection.location.longitude,
        address: detection.location.address || 'Unknown',
        processingTime: detection.processingTime,
        imageSize: detection.imageMetadata?.size || 0
      });
    });

    // Add summary section
    worksheet.addRow([]);
    worksheet.addRow(['SUMMARY STATISTICS']);
    worksheet.addRow(['Total Detections:', detections.length]);
    worksheet.addRow(['Damaged Signs:', detections.filter(d => d.prediction.isDamaged).length]);
    worksheet.addRow(['Undamaged Signs:', detections.filter(d => !d.prediction.isDamaged).length]);
    worksheet.addRow(['Average Confidence:', 
      ((detections.reduce((sum, d) => sum + d.prediction.confidence, 0) / detections.length) * 100).toFixed(2) + '%'
    ]);

    // Generate filename
    const now = new Date();
    const filename = `traffic_sign_detections_${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}.xlsx`;

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Write to response
    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Export to Excel error:', error);
    res.status(500).json({ message: 'Error generating Excel export' });
  }
};

const exportToPDF = async (req, res) => {
  try {
    const { start_date, end_date, damaged_only = false } = req.query;
    
    // Build filter
    let filter = { userId: req.user._id };
    
    if (damaged_only === 'true') {
      filter['prediction.isDamaged'] = true;
    }
    
    if (start_date && end_date) {
      filter.createdAt = {
        $gte: new Date(start_date),
        $lte: new Date(end_date)
      };
    }

    // Fetch detection data
    const detections = await Detection.find(filter)
      .sort({ createdAt: -1 })
      .populate('userId', 'username email')
      .limit(100); // Limit for PDF performance

    // Create PDF document
    const doc = new PDFDocument();
    
    // Generate filename
    const now = new Date();
    const filename = `traffic_sign_detections_${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}.pdf`;

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Pipe PDF to response
    doc.pipe(res);

    // Add title
    doc.fontSize(20).text('Traffic Sign Detection Report', { align: 'center' });
    doc.moveDown();

    // Add summary
    const damagedCount = detections.filter(d => d.prediction.isDamaged).length;
    const undamagedCount = detections.length - damagedCount;
    const avgConfidence = detections.length > 0 ? 
      (detections.reduce((sum, d) => sum + d.prediction.confidence, 0) / detections.length) * 100 : 0;

    doc.fontSize(14).text(`Report Generated: ${now.toLocaleString()}`);
    doc.text(`Total Detections: ${detections.length}`);
    doc.text(`Damaged Signs: ${damagedCount}`);
    doc.text(`Undamaged Signs: ${undamagedCount}`);
    doc.text(`Average Confidence: ${avgConfidence.toFixed(1)}%`);
    doc.moveDown();

    // Add detection details
    doc.fontSize(16).text('Detection Details', { underline: true });
    doc.moveDown();

    detections.forEach((detection, index) => {
      if (index > 0 && index % 10 === 0) {
        doc.addPage();
      }
      
      doc.fontSize(12);
      doc.text(`${index + 1}. ${detection.originalFilename}`);
      doc.text(`   Date: ${detection.createdAt.toLocaleString()}`);
      doc.text(`   Status: ${detection.prediction.isDamaged ? 'DAMAGED' : 'OK'}`);
      doc.text(`   Confidence: ${(detection.prediction.confidence * 100).toFixed(1)}%`);
      doc.text(`   Type: ${detection.prediction.damageType}`);
      doc.text(`   Location: ${detection.location.address || 'Unknown'}`);
      doc.moveDown(0.5);
    });

    // Finalize PDF
    doc.end();

  } catch (error) {
    console.error('Export to PDF error:', error);
    res.status(500).json({ message: 'Error generating PDF export' });
  }
};

module.exports = {
  exportToExcel,
  exportToPDF
};