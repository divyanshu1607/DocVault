const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Require login and admin role for all admin routes
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', adminController.getAdminStats);
router.get('/users', adminController.getUsers);
router.get('/documents', adminController.getAllDocuments);
router.patch('/documents/:id/verify', adminController.verifyDocument);
router.patch('/documents/:id/reject', adminController.rejectDocument);
router.get('/activities', adminController.getSystemActivities);

module.exports = router;
