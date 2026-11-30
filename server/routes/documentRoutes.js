const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Document collection routes
router.get('/', protect, documentController.getDocuments);
router.post('/upload', protect, upload.single('file'), documentController.uploadDocument);

// Actions on single document
router.get('/:id/view', optionalAuth, documentController.viewDocument);
router.get('/:id/download', optionalAuth, documentController.downloadDocument);

router.get('/:id', protect, documentController.getDocumentById);
router.put('/:id', protect, documentController.updateDocument);
router.delete('/:id', protect, documentController.softDeleteDocument);
router.patch('/:id/restore', protect, documentController.restoreDocument);
router.patch('/:id/star', protect, documentController.toggleStar);
router.delete('/:id/permanent', protect, documentController.permanentDeleteDocument);

module.exports = router;
