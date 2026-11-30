const crypto = require('crypto');
const SharedDocument = require('../models/SharedDocument');
const Document = require('../models/Document');
const User = require('../models/User');
const { logActivity } = require('../services/activityService');
const { createNotification } = require('../services/notificationService');

// @desc    Create a new document share (by user email or public link)
// @route   POST /api/sharing
// @access  Private
exports.createShare = async (req, res, next) => {
  try {
    const { documentId, recipientEmail, permission = 'view', expiresInDays = 7 } = req.body;

    const document = await Document.findOne({ _id: documentId, userId: req.user._id, isDeleted: false });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or access denied.' });
    }

    let recipientUser = null;
    let cleanEmail = '';
    if (recipientEmail && recipientEmail.trim()) {
      cleanEmail = recipientEmail.trim().toLowerCase();
      if (cleanEmail === req.user.email.toLowerCase()) {
        return res.status(400).json({ success: false, message: 'You cannot share a document with yourself.' });
      }
      recipientUser = await User.findOne({ email: cleanEmail });
    }

    const shareToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = expiresInDays ? new Date(Date.now() + parseInt(expiresInDays, 10) * 24 * 60 * 60 * 1000) : null;

    const sharedDoc = await SharedDocument.create({
      documentId: document._id,
      ownerId: req.user._id,
      recipientId: recipientUser ? recipientUser._id : null,
      recipientEmail: cleanEmail,
      shareToken,
      permission: permission === 'download' ? 'download' : 'view',
      expiresAt,
    });

    await logActivity({
      userId: req.user._id,
      action: 'DOCUMENT_SHARED',
      description: cleanEmail
        ? `Shared document "${document.title}" with ${cleanEmail} (${permission}).`
        : `Generated public share link for "${document.title}" (${permission}).`,
      documentId: document._id,
    });

    if (recipientUser) {
      await createNotification({
        userId: recipientUser._id,
        title: 'Document Shared With You',
        message: `${req.user.fullName} shared "${document.title}" with you (${permission} permission).`,
        type: 'info',
        link: `/shared-documents`,
      });
    }

    const shareUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/share/${shareToken}`;

    res.status(201).json({
      success: true,
      message: 'Share link created successfully.',
      share: sharedDoc,
      shareUrl,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all documents shared by user and shared with user
// @route   GET /api/sharing
// @access  Private
exports.getShares = async (req, res, next) => {
  try {
    // 1. Documents shared by current user
    const sharedByMe = await SharedDocument.find({ ownerId: req.user._id, isRevoked: false })
      .populate('documentId', 'title category mimeType fileSize originalFileName isDeleted')
      .populate('recipientId', 'fullName email profilePicture')
      .sort({ createdAt: -1 });

    // 2. Documents shared with current user
    const sharedWithMe = await SharedDocument.find({
      $or: [{ recipientId: req.user._id }, { recipientEmail: req.user.email.toLowerCase() }],
      isRevoked: false,
    })
      .populate('documentId', 'title category mimeType fileSize originalFileName isDeleted')
      .populate('ownerId', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      sharedByMe: sharedByMe.filter((s) => s.documentId && !s.documentId.isDeleted),
      sharedWithMe: sharedWithMe.filter((s) => s.documentId && !s.documentId.isDeleted),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get shared document info by token (for preview page)
// @route   GET /api/sharing/:token
// @access  Public
exports.getShareByToken = async (req, res, next) => {
  try {
    const { token } = req.params;

    const shareRecord = await SharedDocument.findOne({ shareToken: token })
      .populate('documentId', 'title category description mimeType fileSize originalFileName issueDate expiryDate issuingAuthority isDeleted')
      .populate('ownerId', 'fullName email');

    if (!shareRecord) {
      return res.status(404).json({ success: false, message: 'Share link not found or invalid.' });
    }

    if (shareRecord.isRevoked) {
      return res.status(410).json({ success: false, message: 'This share link has been revoked by the owner.' });
    }

    if (shareRecord.expiresAt && new Date(shareRecord.expiresAt) < new Date()) {
      return res.status(410).json({ success: false, message: 'This share link has expired.' });
    }

    if (!shareRecord.documentId || shareRecord.documentId.isDeleted) {
      return res.status(404).json({ success: false, message: 'The shared document is no longer available.' });
    }

    res.status(200).json({
      success: true,
      share: {
        id: shareRecord._id,
        permission: shareRecord.permission,
        expiresAt: shareRecord.expiresAt,
        ownerName: shareRecord.ownerId.fullName,
        document: shareRecord.documentId,
        token: shareRecord.shareToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Revoke sharing access
// @route   DELETE /api/sharing/:id
// @access  Private
exports.revokeShare = async (req, res, next) => {
  try {
    const shareRecord = await SharedDocument.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
    }).populate('documentId', 'title');

    if (!shareRecord) {
      return res.status(404).json({ success: false, message: 'Share record not found.' });
    }

    shareRecord.isRevoked = true;
    await shareRecord.save();

    await logActivity({
      userId: req.user._id,
      action: 'SHARE_REVOKED',
      description: `Revoked share link for document "${shareRecord.documentId ? shareRecord.documentId.title : 'Document'}".`,
      documentId: shareRecord.documentId ? shareRecord.documentId._id : null,
    });

    res.status(200).json({
      success: true,
      message: 'Share link revoked successfully.',
    });
  } catch (error) {
    next(error);
  }
};
