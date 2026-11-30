const User = require('../models/User');
const Document = require('../models/Document');
const Activity = require('../models/Activity');
const { logActivity } = require('../services/activityService');
const { createNotification } = require('../services/notificationService');

// @desc    Get admin dashboard metrics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
exports.getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalDocuments,
      pendingVerifications,
      verifiedDocuments,
      rejectedDocuments,
      storageResult,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),
      Document.countDocuments({ isDeleted: false }),
      Document.countDocuments({ verificationStatus: 'Pending', isDeleted: false }),
      Document.countDocuments({ verificationStatus: 'Verified', isDeleted: false }),
      Document.countDocuments({ verificationStatus: 'Rejected', isDeleted: false }),
      Document.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: null, totalBytes: { $sum: '$fileSize' } } },
      ]),
      User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
    ]);

    const totalStorageBytes = storageResult.length > 0 ? storageResult[0].totalBytes : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalDocuments,
        pendingVerifications,
        verifiedDocuments,
        rejectedDocuments,
        totalStorageBytes,
        recentUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private (Admin only)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-password');

    // Aggregate document count per user
    const docCounts = await Document.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$userId', count: { $sum: 1 }, storage: { $sum: '$fileSize' } } },
    ]);

    const map = {};
    docCounts.forEach((d) => {
      map[d._id.toString()] = { count: d.count, storage: d.storage };
    });

    const enrichedUsers = users.map((u) => {
      const stats = map[u._id.toString()] || { count: 0, storage: 0 };
      return {
        ...u.toObject(),
        documentCount: stats.count,
        storageUsed: stats.storage,
      };
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: enrichedUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all documents for review
// @route   GET /api/admin/documents
// @access  Private (Admin only)
exports.getAllDocuments = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 20 } = req.query;

    const query = { isDeleted: false };
    if (status) query.verificationStatus = status;
    if (category) query.category = category;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { category: regex }, { issuingAuthority: regex }];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [documents, total] = await Promise.all([
      Document.find(query)
        .populate('userId', 'fullName email mobile')
        .populate('verifiedBy', 'fullName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Document.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: documents.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify a document
// @route   PATCH /api/admin/documents/:id/verify
// @access  Private (Admin only)
exports.verifyDocument = async (req, res, next) => {
  try {
    const { remarks = 'Document details and issuing credentials verified in academic simulation.' } = req.body;
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    document.verificationStatus = 'Verified';
    document.verificationRemarks = remarks.trim();
    document.verifiedBy = req.user._id;
    document.verifiedAt = new Date();
    await document.save();

    await logActivity({
      userId: req.user._id,
      action: 'DOCUMENT_VERIFIED',
      description: `Admin ${req.user.fullName} marked "${document.title}" as Verified.`,
      documentId: document._id,
      metadata: { remarks },
    });

    // Notify document owner
    await createNotification({
      userId: document.userId,
      title: 'Document Verified',
      message: `Your document "${document.title}" has been verified successfully. Remarks: ${remarks}`,
      type: 'success',
      link: `/documents/${document._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Document has been verified successfully.',
      document,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a document with remarks
// @route   PATCH /api/admin/documents/:id/reject
// @access  Private (Admin only)
exports.rejectDocument = async (req, res, next) => {
  try {
    const { remarks } = req.body;

    if (!remarks || !remarks.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Verification rejection requires remarks explaining the reason.',
      });
    }

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    document.verificationStatus = 'Rejected';
    document.verificationRemarks = remarks.trim();
    document.verifiedBy = req.user._id;
    document.verifiedAt = new Date();
    await document.save();

    await logActivity({
      userId: req.user._id,
      action: 'DOCUMENT_REJECTED',
      description: `Admin ${req.user.fullName} rejected "${document.title}". Reason: ${remarks}`,
      documentId: document._id,
      metadata: { remarks },
    });

    // Notify document owner
    await createNotification({
      userId: document.userId,
      title: 'Document Rejected',
      message: `Your document "${document.title}" was not verified. Reason: ${remarks}`,
      type: 'danger',
      link: `/documents/${document._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Document verification marked as rejected.',
      document,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all system activity
// @route   GET /api/admin/activities
// @access  Private (Admin only)
exports.getSystemActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find()
      .populate('userId', 'fullName email role')
      .populate('documentId', 'title')
      .sort({ createdAt: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};
