const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/stats', dashboardController.getStats);
router.get('/recent-documents', dashboardController.getRecentDocuments);
router.get('/activity', dashboardController.getActivity);

module.exports = router;
