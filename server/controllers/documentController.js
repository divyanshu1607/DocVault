  const path = require("path");
  const fs = require("fs");
  const uploadsDir = require("../config/storage");

  // Resolve files safely inside the configured storage directory.
  const resolveStoredFilePath = (fileName, filePath) => {
    const storageRoot = path.resolve(uploadsDir);
    const candidates = [fileName, filePath];

    for (const candidate of candidates) {
      if (!candidate || typeof candidate !== "string") continue;

      const safeFileName = path.basename(path.win32.basename(candidate));
      if (!safeFileName || safeFileName === "." || safeFileName === "..") {
        continue;
      }

      const resolvedPath = path.resolve(storageRoot, safeFileName);
      const relativePath = path.relative(storageRoot, resolvedPath);

      if (
        !relativePath.startsWith("..") &&
        !path.isAbsolute(relativePath) &&
        fs.existsSync(resolvedPath)
      ) {
        return resolvedPath;
      }
    }

    return null;
  };

  const Document = require("../models/Document");
  const Folder = require("../models/Folder");
  const SharedDocument = require("../models/SharedDocument");
  const { logActivity } = require("../services/activityService");
  const { createNotification } = require("../services/notificationService");

  // @desc    Get all documents for current user
  // @route   GET /api/documents
  // @access  Private
  exports.getDocuments = async (req, res, next) => {
    try {
      const {
        category,
        folderId,
        isStarred,
        isIssued,
        trash,
        search,
        sortBy = "createdAt",
        sortOrder = "desc",
        page = 1,
        limit = 20,
      } = req.query;

      const query = {
        userId: req.user._id,
        isDeleted: trash === "true",
      };

      if (category) query.category = category;

      if (folderId !== undefined) {
        query.folderId = folderId === "null" || folderId === "" ? null : folderId;
      }

      if (isStarred === "true") query.isStarred = true;

      if (isIssued === "true") {
        query.isIssued = true;
      } else if (isIssued === "false") {
        query.isIssued = false;
      }

      if (search) {
        const searchRegex = new RegExp(search.trim(), "i");

        query.$or = [
          { title: searchRegex },
          { description: searchRegex },
          { originalFileName: searchRegex },
          { issuingAuthority: searchRegex },
          { category: searchRegex },
        ];
      }

      const sort = {};
      sort[sortBy] = sortOrder === "asc" ? 1 : -1;

      const pageNum = parseInt(page, 10) || 1;
      const limitNum = parseInt(limit, 10) || 20;
      const skip = (pageNum - 1) * limitNum;

      const [documents, total] = await Promise.all([
        Document.find(query)
          .populate("folderId", "name color")
          .sort(sort)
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

  // @desc    Upload a new document
  // @route   POST /api/documents/upload
  // @access  Private
  exports.uploadDocument = async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message:
            "No file uploaded. Please select a valid PDF or image file (max 10MB).",
        });
      }

      const {
        title,
        category,
        description = "",
        folderId = null,
        issuingAuthority = "",
        issueDate = null,
        expiryDate = null,
        isIssued = false,
      } = req.body;

      if (!title || !category) {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }

        return res.status(400).json({
          success: false,
          message: "Document title and category are required.",
        });
      }

      let targetFolderId = null;

      if (folderId && folderId !== "null" && folderId !== "") {
        const folder = await Folder.findOne({
          _id: folderId,
          userId: req.user._id,
        });

        if (folder) targetFolderId = folder._id;
      }

      const newDoc = await Document.create({
        userId: req.user._id,
        title: title.trim(),
        category: category.trim(),
        description: description.trim(),
        fileName: req.file.filename,
        originalFileName: req.file.originalname,
        filePath: req.file.path,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        folderId: targetFolderId,
        issuingAuthority: issuingAuthority.trim(),
        issueDate: issueDate ? new Date(issueDate) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        isIssued: Boolean(
          isIssued === "true" ||
          isIssued === true ||
          Boolean(issuingAuthority.trim()),
        ),
        verificationStatus: "Verified",
      });

      await logActivity({
        userId: req.user._id,
        action: "DOCUMENT_UPLOADED",
        description: `Uploaded document "${newDoc.title}" (${newDoc.category}).`,
        documentId: newDoc._id,
      });

      await createNotification({
        userId: req.user._id,
        title: "Document Uploaded",
        message: `Your document "${newDoc.title}" has been uploaded successfully and is ready to use.`,
        type: "success",
        link: `/documents/${newDoc._id}`,
      });

      res.status(201).json({
        success: true,
        message: "Document uploaded successfully.",
        document: newDoc,
      });
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (err) {
          console.error("Failed to remove uploaded file:", err.message);
        }
      }

      next(error);
    }
  };

  // @desc    Get single document details
  // @route   GET /api/documents/:id
  // @access  Private
  exports.getDocumentById = async (req, res, next) => {
    try {
      const document = await Document.findById(req.params.id).populate(
        "folderId",
        "name color",
      );

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found.",
        });
      }

      if (
        document.userId.toString() !== req.user._id.toString() &&
        req.user.role !== "admin"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Forbidden: You do not have permission to access this document.",
        });
      }

      res.status(200).json({
        success: true,
        document,
      });
    } catch (error) {
      next(error);
    }
  };

  // @desc    Secure document view
  // @route   GET /api/documents/:id/view
  // @access  Private (or shared token query)
  exports.viewDocument = async (req, res, next) => {
    try {
      const { token } = req.query;
      const document = await Document.findById(req.params.id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found.",
        });
      }

      let authorized = false;

      if (
        req.user &&
        (document.userId.toString() === req.user._id.toString() ||
          req.user.role === "admin")
      ) {
        authorized = true;
      }

      if (!authorized && token) {
        const shareRecord = await SharedDocument.findOne({
          documentId: document._id,
          shareToken: token,
          isRevoked: false,
        });

        if (
          shareRecord &&
          (!shareRecord.expiresAt || new Date(shareRecord.expiresAt) > new Date())
        ) {
          authorized = true;
        }
      }

      if (!authorized && req.user) {
        const shareRecord = await SharedDocument.findOne({
          documentId: document._id,
          $or: [
            { recipientId: req.user._id },
            { recipientEmail: req.user.email.toLowerCase() },
          ],
          isRevoked: false,
        });

        if (
          shareRecord &&
          (!shareRecord.expiresAt || new Date(shareRecord.expiresAt) > new Date())
        ) {
          authorized = true;
        }
      }

      if (!authorized) {
        return res.status(403).json({
          success: false,
          message:
            "Forbidden: You are not authorized to view this document or the link has expired.",
        });
      }

      const safePath = resolveStoredFilePath(document.fileName, document.filePath);

      if (!safePath) {
        return res.status(403).json({
          success: false,
          message: "Access denied: invalid file path.",
        });
      }

      if (!fs.existsSync(safePath)) {
        return res.status(404).json({
          success: false,
          message: "Document file not found on disk.",
        });
      }

      res.setHeader("Content-Type", document.mimeType);
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${encodeURIComponent(document.originalFileName)}"`,
      );
      res.setHeader("Cache-Control", "private, max-age=3600");

      const fileStream = fs.createReadStream(safePath);
      fileStream.pipe(res);
    } catch (error) {
      next(error);
    }
  };

  // @desc    Secure document download
  // @route   GET /api/documents/:id/download
  // @access  Private (or shared token query)
  exports.downloadDocument = async (req, res, next) => {
    try {
      const { token } = req.query;
      const document = await Document.findById(req.params.id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found.",
        });
      }

      let authorized = false;

      if (
        req.user &&
        (document.userId.toString() === req.user._id.toString() ||
          req.user.role === "admin")
      ) {
        authorized = true;
      }

      if (!authorized && token) {
        const shareRecord = await SharedDocument.findOne({
          documentId: document._id,
          shareToken: token,
          permission: "download",
          isRevoked: false,
        });

        if (
          shareRecord &&
          (!shareRecord.expiresAt || new Date(shareRecord.expiresAt) > new Date())
        ) {
          authorized = true;
        }
      }

      if (!authorized && req.user) {
        const shareRecord = await SharedDocument.findOne({
          documentId: document._id,
          $or: [
            { recipientId: req.user._id },
            { recipientEmail: req.user.email.toLowerCase() },
          ],
          permission: "download",
          isRevoked: false,
        });

        if (
          shareRecord &&
          (!shareRecord.expiresAt || new Date(shareRecord.expiresAt) > new Date())
        ) {
          authorized = true;
        }
      }

      if (!authorized) {
        return res.status(403).json({
          success: false,
          message:
            "Forbidden: You do not have permission to download this document or the link has expired.",
        });
      }

      const safePath = resolveStoredFilePath(document.fileName, document.filePath);

      if (!safePath) {
        return res.status(403).json({
          success: false,
          message: "Access denied: invalid file path.",
        });
      }

      if (!fs.existsSync(safePath)) {
        return res.status(404).json({
          success: false,
          message: "Document file not found on disk.",
        });
      }

      if (req.user) {
        await logActivity({
          userId: req.user._id,
          action: "DOCUMENT_DOWNLOADED",
          description: `Downloaded document "${document.title}".`,
          documentId: document._id,
        });
      }

      res.download(safePath, document.originalFileName);
    } catch (error) {
      next(error);
    }
  };

  // @desc    Update document metadata
  // @route   PUT /api/documents/:id
  // @access  Private
  exports.updateDocument = async (req, res, next) => {
    try {
      const document = await Document.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found or access denied.",
        });
      }

      const {
        title,
        category,
        description,
        folderId,
        issuingAuthority,
        issueDate,
        expiryDate,
        isIssued,
      } = req.body;

      const oldTitle = document.title;

      if (title) document.title = title.trim();
      if (category) document.category = category.trim();

      if (description !== undefined) {
        document.description = description.trim();
      }

      if (issuingAuthority !== undefined) {
        document.issuingAuthority = issuingAuthority.trim();
      }

      if (issueDate !== undefined) {
        document.issueDate = issueDate ? new Date(issueDate) : null;
      }

      if (expiryDate !== undefined) {
        document.expiryDate = expiryDate ? new Date(expiryDate) : null;
      }

      if (isIssued !== undefined) {
        document.isIssued = Boolean(isIssued);
      }

      if (folderId !== undefined) {
        if (folderId === null || folderId === "null" || folderId === "") {
          document.folderId = null;
        } else {
          const folder = await Folder.findOne({
            _id: folderId,
            userId: req.user._id,
          });

          if (folder) document.folderId = folder._id;
        }
      }

      await document.save();

      await logActivity({
        userId: req.user._id,
        action: "DOCUMENT_UPDATED",
        description:
          oldTitle !== document.title
            ? `Renamed document from "${oldTitle}" to "${document.title}".`
            : `Updated details for document "${document.title}".`,
        documentId: document._id,
      });

      res.status(200).json({
        success: true,
        message: "Document updated successfully.",
        document,
      });
    } catch (error) {
      next(error);
    }
  };

  // @desc    Soft delete document
  // @route   DELETE /api/documents/:id
  // @access  Private
  exports.softDeleteDocument = async (req, res, next) => {
    try {
      const document = await Document.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found or access denied.",
        });
      }

      document.isDeleted = true;
      document.deletedAt = new Date();

      await document.save();

      await logActivity({
        userId: req.user._id,
        action: "DOCUMENT_TRASHED",
        description: `Moved document "${document.title}" to Trash.`,
        documentId: document._id,
      });

      res.status(200).json({
        success: true,
        message: `Document "${document.title}" moved to Trash.`,
        document,
      });
    } catch (error) {
      next(error);
    }
  };

  // @desc    Restore document from Trash
  // @route   PATCH /api/documents/:id/restore
  // @access  Private
  exports.restoreDocument = async (req, res, next) => {
    try {
      const document = await Document.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found or access denied.",
        });
      }

      document.isDeleted = false;
      document.deletedAt = null;

      await document.save();

      await logActivity({
        userId: req.user._id,
        action: "DOCUMENT_RESTORED",
        description: `Restored document "${document.title}" from Trash.`,
        documentId: document._id,
      });

      res.status(200).json({
        success: true,
        message: `Document "${document.title}" restored successfully.`,
        document,
      });
    } catch (error) {
      next(error);
    }
  };

  // @desc    Toggle Starred status
  // @route   PATCH /api/documents/:id/star
  // @access  Private
  exports.toggleStar = async (req, res, next) => {
    try {
      const document = await Document.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found or access denied.",
        });
      }

      document.isStarred = !document.isStarred;

      await document.save();

      await logActivity({
        userId: req.user._id,
        action: document.isStarred ? "DOCUMENT_STARRED" : "DOCUMENT_UNSTARRED",
        description: `${document.isStarred ? "Added" : "Removed"} "${document.title}" ${
          document.isStarred ? "to" : "from"
        } Starred.`,
        documentId: document._id,
      });

      res.status(200).json({
        success: true,
        message: document.isStarred
          ? "Added to Starred."
          : "Removed from Starred.",
        isStarred: document.isStarred,
      });
    } catch (error) {
      next(error);
    }
  };

  // @desc    Permanently delete document
  // @route   DELETE /api/documents/:id/permanent
  // @access  Private
  exports.permanentDeleteDocument = async (req, res, next) => {
    try {
      const document = await Document.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found or access denied.",
        });
      }

      const safePath = resolveStoredFilePath(document.fileName, document.filePath);

      if (safePath && fs.existsSync(safePath)) {
        try {
          fs.unlinkSync(safePath);
        } catch (err) {
          console.error("Failed to unlink physical file:", err.message);
        }
      }

      await SharedDocument.deleteMany({
        documentId: document._id,
      });

      await Document.deleteOne({
        _id: document._id,
      });

      await logActivity({
        userId: req.user._id,
        action: "DOCUMENT_PERMANENTLY_DELETED",
        description: `Permanently deleted document "${document.title}".`,
      });

      res.status(200).json({
        success: true,
        message: `Document "${document.title}" has been permanently deleted from storage and database.`,
      });
    } catch (error) {
      next(error);
    }
  };
