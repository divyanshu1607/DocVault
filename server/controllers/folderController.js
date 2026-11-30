const Folder = require('../models/Folder');
const Document = require('../models/Document');
const { logActivity } = require('../services/activityService');

// @desc    Get all folders for current user with document count
// @route   GET /api/folders
// @access  Private
exports.getFolders = async (req, res, next) => {
  try {
    const folders = await Folder.find({ userId: req.user._id }).sort({ createdAt: 1 });

    // Calculate document count for each folder
    const folderIds = folders.map((f) => f._id);
    const docCounts = await Document.aggregate([
      {
        $match: {
          userId: req.user._id,
          folderId: { $in: folderIds },
          isDeleted: false,
        },
      },
      {
        $group: {
          _id: '$folderId',
          count: { $sum: 1 },
          totalSize: { $sum: '$fileSize' },
        },
      },
    ]);

    const countMap = {};
    docCounts.forEach((c) => {
      countMap[c._id.toString()] = {
        count: c.count,
        totalSize: c.totalSize,
      };
    });

    const enrichedFolders = folders.map((folder) => {
      const stats = countMap[folder._id.toString()] || { count: 0, totalSize: 0 };
      return {
        ...folder.toObject(),
        documentCount: stats.count,
        totalSize: stats.totalSize,
      };
    });

    res.status(200).json({
      success: true,
      data: enrichedFolders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new folder
// @route   POST /api/folders
// @access  Private
exports.createFolder = async (req, res, next) => {
  try {
    const { name, description = '', color = '#2563EB' } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Folder name is required.' });
    }

    const existing = await Folder.findOne({ userId: req.user._id, name: name.trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A folder with this name already exists.' });
    }

    const folder = await Folder.create({
      userId: req.user._id,
      name: name.trim(),
      description: description.trim(),
      color,
    });

    await logActivity({
      userId: req.user._id,
      action: 'FOLDER_CREATED',
      description: `Created folder "${folder.name}".`,
    });

    res.status(201).json({
      success: true,
      message: 'Folder created successfully.',
      folder: { ...folder.toObject(), documentCount: 0, totalSize: 0 },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update / rename a folder
// @route   PUT /api/folders/:id
// @access  Private
exports.updateFolder = async (req, res, next) => {
  try {
    const { name, description, color } = req.body;
    const folder = await Folder.findOne({ _id: req.params.id, userId: req.user._id });

    if (!folder) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }

    if (name && name.trim() !== folder.name) {
      const existing = await Folder.findOne({
        userId: req.user._id,
        name: name.trim(),
        _id: { $ne: folder._id },
      });
      if (existing) {
        return res.status(400).json({ success: false, message: 'A folder with this name already exists.' });
      }
      folder.name = name.trim();
    }

    if (description !== undefined) folder.description = description.trim();
    if (color) folder.color = color;

    await folder.save();

    await logActivity({
      userId: req.user._id,
      action: 'FOLDER_UPDATED',
      description: `Updated folder "${folder.name}".`,
    });

    res.status(200).json({
      success: true,
      message: 'Folder updated successfully.',
      folder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a folder (unlinks documents, does NOT delete them)
// @route   DELETE /api/folders/:id
// @access  Private
exports.deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, userId: req.user._id });

    if (!folder) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }

    // Unlink documents from this folder
    const unlinked = await Document.updateMany(
      { userId: req.user._id, folderId: folder._id },
      { $set: { folderId: null } }
    );

    await Folder.deleteOne({ _id: folder._id });

    await logActivity({
      userId: req.user._id,
      action: 'FOLDER_DELETED',
      description: `Deleted folder "${folder.name}". ${unlinked.modifiedCount} documents preserved and moved to root.`,
    });

    res.status(200).json({
      success: true,
      message: `Folder "${folder.name}" deleted. Its documents have been moved to root unfiled.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Move document to a folder (or unfile if folderId is null/empty)
// @route   PATCH /api/folders/:id/move-document
// @access  Private
exports.moveDocument = async (req, res, next) => {
  try {
    const { documentId } = req.body;
    const targetFolderId = req.params.id === 'root' || req.params.id === 'null' ? null : req.params.id;

    const document = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    let folderName = 'Root (Unfiled)';
    if (targetFolderId) {
      const folder = await Folder.findOne({ _id: targetFolderId, userId: req.user._id });
      if (!folder) {
        return res.status(404).json({ success: false, message: 'Target folder not found.' });
      }
      folderName = folder.name;
    }

    document.folderId = targetFolderId;
    await document.save();

    await logActivity({
      userId: req.user._id,
      action: 'DOCUMENT_MOVED',
      description: `Moved document "${document.title}" to ${folderName}.`,
      documentId: document._id,
    });

    res.status(200).json({
      success: true,
      message: `Document moved to ${folderName}.`,
      document,
    });
  } catch (error) {
    next(error);
  }
};
