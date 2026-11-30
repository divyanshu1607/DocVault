const Document = require('../models/Document');
const SharedDocument = require('../models/SharedDocument');
const Activity = require('../models/Activity');
const Folder = require('../models/Folder');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalDocuments,
      verifiedDocuments,
      pendingDocuments,
      rejectedDocuments,
      sharedCount,
      starredCount,
      trashCount,
      storageResult,
      categoryStats,
      folderCount,
    ] = await Promise.all([
      Document.countDocuments({ userId, isDeleted: false }),
      Document.countDocuments({ userId, isDeleted: false, verificationStatus: 'Verified' }),
      Document.countDocuments({ userId, isDeleted: false, verificationStatus: 'Pending' }),
      Document.countDocuments({ userId, isDeleted: false, verificationStatus: 'Rejected' }),
      SharedDocument.countDocuments({ ownerId: userId, isRevoked: false }),
      Document.countDocuments({ userId, isDeleted: false, isStarred: true }),
      Document.countDocuments({ userId, isDeleted: true }),
      Document.aggregate([
        { $match: { userId, isDeleted: false } },
        { $group: { _id: null, totalBytes: { $sum: '$fileSize' } } },
      ]),
      Document.aggregate([
        { $match: { userId, isDeleted: false } },
        { $group: { _id: '$category', count: { $sum: 1 }, size: { $sum: '$fileSize' } } },
        { $sort: { count: -1 } },
      ]),
      Folder.countDocuments({ userId }),
    ]);

    const storageUsedBytes = storageResult.length > 0 ? storageResult[0].totalBytes : 0;
    const maxStorageQuotaBytes = 1024 * 1024 * 1024; // 1 GB allocated per student vault

    res.status(200).json({
      success: true,
      stats: {
        totalDocuments,
        verifiedDocuments,
        pendingDocuments,
        rejectedDocuments,
        sharedDocuments: sharedCount,
        starredDocuments: starredCount,
        trashCount,
        folderCount,
        storageUsedBytes,
        storageQuotaBytes: maxStorageQuotaBytes,
        storagePercentage: Math.min(100, Math.round((storageUsedBytes / maxStorageQuotaBytes) * 100)),
        categoryOverview: categoryStats.map((item) => ({
          name: item._id,
          count: item.count,
          size: item.size,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recently uploaded / modified documents
// @route   GET /api/dashboard/recent-documents
// @access  Private
exports.getRecentDocuments = async (req, res, next) => {
  try {
    const recentDocs = await Document.find({ userId: req.user._id, isDeleted: false })
      .populate('folderId', 'name color')
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: recentDocs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent activities
// @route   GET /api/dashboard/activity
// @access  Private
exports.getActivity = async (req, res, next) => {
  try {
    const activities = await Activity.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};
