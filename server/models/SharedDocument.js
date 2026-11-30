const mongoose = require('mongoose');

const sharedDocumentSchema = new mongoose.Schema(
  {
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    recipientEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    shareToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    permission: {
      type: String,
      enum: ['view', 'download'],
      default: 'view',
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    isRevoked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

sharedDocumentSchema.index({ ownerId: 1, createdAt: -1 });
sharedDocumentSchema.index({ recipientEmail: 1 });

module.exports = mongoose.model('SharedDocument', sharedDocumentSchema);
