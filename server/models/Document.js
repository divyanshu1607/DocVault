const mongoose = require("mongoose");

const documentCategories = [
  "Aadhaar Card",
  "PAN Card",
  "Driving Licence",
  "Voter ID",
  "Passport",
  "Education Certificates",
  "Marksheet",
  "Birth Certificate",
  "Income Certificate",
  "Caste Certificate",
  "Bank Documents",
  "Other Documents",
];

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Document title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: documentCategories,
        message: "{VALUE} is not a valid document category",
      },
      index: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    fileName: {
      type: String,
      required: true,
    },
    originalFileName: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Folder",
      default: null,
      index: true,
    },
    issuingAuthority: {
      type: String,
      default: "",
      trim: true,
    },
    issueDate: {
      type: Date,
      default: null,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    isIssued: {
      type: Boolean,
      default: false,
    },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Verified",
      index: true,
    },
    verificationRemarks: {
      type: String,
      default: "",
      trim: true,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    isStarred: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes for fast filtering and queries
documentSchema.index({ userId: 1, isDeleted: 1, createdAt: -1 });
documentSchema.index({ userId: 1, category: 1 });
documentSchema.index({ userId: 1, isStarred: 1 });
documentSchema.index({ userId: 1, folderId: 1 });

module.exports = mongoose.model("Document", documentSchema);
module.exports.CATEGORIES = documentCategories;
