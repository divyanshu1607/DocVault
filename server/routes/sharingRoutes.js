const express = require('express');
const router = express.Router();
const sharingController = require('../controllers/sharingController');
const { protect } = require('../middleware/auth');

// Public preview route for shared links
router.get('/:token', sharingController.getShareByToken);

// Protected routes for managing shares
router.post('/', protect, sharingController.createShare);
router.get('/', protect, sharingController.getShares);
router.delete('/:id', protect, sharingController.revokeShare);

module.exports = router;
