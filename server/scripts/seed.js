require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const connectDB = require("../config/db");

const User = require("../models/User");
const Document = require("../models/Document");
const Folder = require("../models/Folder");
const Activity = require("../models/Activity");
const Notification = require("../models/Notification");
const SharedDocument = require("../models/SharedDocument");

const uploadsDir = require("../config/storage");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Generate valid minimal PDF buffer
function generateSamplePdf(title, subtitle) {
  const content = `BT /F1 20 Tf 50 720 Td (${title}) Tj /F1 12 Tf 0 -30 Td (${subtitle}) Tj /F1 10 Tf 0 -25 Td (Digital Document ID: DOC-${Date.now().toString().slice(-6)}) Tj ET`;
  const streamLength = Buffer.byteLength(content);
  return Buffer.from(
    `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${streamLength} >> stream
${content}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
0000000244 00000 n 
0000000350 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
423
%%EOF`,
  );
}

// Minimal valid 100x100 PNG
const samplePngBase64 =
  "iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAABmJLR0QA/wD/AP+gvaeTAAAAPUlEQVR42u3BAQEAMAyAMKp/67t8qYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA2wF2twABY5lQ4QAAAABJRU5ErkJggg==";

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log("[Seed] Connected to database. Preparing seed data...");

    // Clean existing seed collections
    await User.deleteMany({});
    await Document.deleteMany({});
    await Folder.deleteMany({});
    await Activity.deleteMany({});
    await Notification.deleteMany({});
    await SharedDocument.deleteMany({});
    console.log("[Seed] Previous collections cleared.");

    // 1. Create Administrator
    const admin = await User.create({
      fullName: "System Administrator",
      email: "admin@docvault.local",
      mobile: "9876543210",
      password: "AdminPassword@123",
      role: "admin",
      profilePicture:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    });
    console.log(
      `[Seed] Admin created: ${admin.email} (Password: AdminPassword@123)`,
    );

    // 2. Create Demo Student/User
    const student = await User.create({
      fullName: "Rahul Sharma",
      email: "student@docvault.local",
      mobile: "9812345678",
      password: "StudentPassword@123",
      role: "user",
      profilePicture:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
    });
    console.log(
      `[Seed] Student created: ${student.email} (Password: StudentPassword@123)`,
    );

    // 3. Create Second Demo User for sharing tests
    const peerUser = await User.create({
      fullName: "Priya Patel",
      email: "priya@docvault.local",
      mobile: "9898989898",
      password: "StudentPassword@123",
      role: "user",
    });

    // 4. Create Default Folders for Student
    const folderNames = [
      {
        name: "Personal",
        color: "#3B82F6",
        description: "Personal identity cards and records",
      },
      {
        name: "Education",
        color: "#10B981",
        description: "Degree certificates, marksheets and academic records",
      },
      {
        name: "Identity",
        color: "#6366F1",
        description: "Official government-issued identification cards",
      },
      {
        name: "Financial",
        color: "#F59E0B",
        description: "Bank passbooks, tax statements and accounts",
      },
      {
        name: "Certificates",
        color: "#8B5CF6",
        description: "Birth, caste and income certificates",
      },
      {
        name: "Other",
        color: "#64748B",
        description: "General documents and misc records",
      },
    ];

    const createdFolders = {};
    for (const f of folderNames) {
      const folder = await Folder.create({
        userId: student._id,
        name: f.name,
        description: f.description,
        color: f.color,
      });
      createdFolders[f.name] = folder._id;
    }
    console.log("[Seed] Default folders created.");

    // 5. Create Sample Physical Files & Documents
    const sampleDocs = [
      {
        title: "Aadhaar Identification Card",
        category: "Aadhaar Card",
        description: "Resident UIDAI identification proof card.",
        isIssued: true,
        issuingAuthority: "Unique Identification Authority of India (UIDAI)",
        issueDate: new Date("2021-03-15"),
        verificationStatus: "Verified",
        verificationRemarks:
          "Verified against academic simulated UIDAI registry.",
        verifiedBy: admin._id,
        verifiedAt: new Date(),
        folderId: createdFolders["Identity"],
        isStarred: true,
        isPdf: true,
      },
      {
        title: "Permanent Account Number (PAN) Card",
        category: "PAN Card",
        description: "Income Tax Department PAN identification document.",
        isIssued: true,
        issuingAuthority: "Income Tax Department, Govt of India",
        issueDate: new Date("2022-01-20"),
        verificationStatus: "Verified",
        verificationRemarks:
          "PAN details verified against simulated NSDL database.",
        verifiedBy: admin._id,
        verifiedAt: new Date(),
        folderId: createdFolders["Identity"],
        isStarred: true,
        isPdf: false,
      },
      {
        title: "B.Tech Degree Certificate",
        category: "Education Certificates",
        description:
          "Bachelor of Technology in Computer Science & Engineering.",
        isIssued: true,
        issuingAuthority: "State Technical University",
        issueDate: new Date("2024-06-10"),
        verificationStatus: "Verified",
        verificationRemarks:
          "Degree credential verified with university registrar registry.",
        verifiedBy: admin._id,
        verifiedAt: new Date(),
        folderId: createdFolders["Education"],
        isStarred: true,
        isPdf: true,
      },
      {
        title: "Class 12th Higher Secondary Marksheet",
        category: "Marksheet",
        description: "Higher Secondary School Board examination marksheet.",
        isIssued: true,
        issuingAuthority: "Central Board of Secondary Education (CBSE)",
        issueDate: new Date("2020-05-18"),
        verificationStatus: "Pending",
        verificationRemarks: "",
        folderId: createdFolders["Education"],
        isStarred: false,
        isPdf: true,
      },
      {
        title: "Permanent Driving Licence",
        category: "Driving Licence",
        description: "Motor vehicle driving licence for LMV & MCWG.",
        isIssued: true,
        issuingAuthority: "Regional Transport Authority (RTO)",
        issueDate: new Date("2023-08-11"),
        expiryDate: new Date("2043-08-10"),
        verificationStatus: "Pending",
        verificationRemarks: "",
        folderId: createdFolders["Personal"],
        isStarred: false,
        isPdf: true,
      },
      {
        title: "Savings Bank Account Passbook",
        category: "Bank Documents",
        description:
          "Official front page of bank savings account passbook with IFSC & MICR.",
        isIssued: false,
        issuingAuthority: "State Bank of India",
        issueDate: new Date("2023-11-05"),
        verificationStatus: "Pending",
        verificationRemarks: "",
        folderId: createdFolders["Financial"],
        isStarred: false,
        isPdf: false,
      },
      {
        title: "Income Certificate 2024-25",
        category: "Income Certificate",
        description:
          "Annual family income certificate issued by Tehsildar revenue office.",
        isIssued: true,
        issuingAuthority: "Revenue Department",
        issueDate: new Date("2024-04-01"),
        expiryDate: new Date("2025-03-31"),
        verificationStatus: "Rejected",
        verificationRemarks:
          "Digital seal stamp unclear. Please upload a high-resolution scan.",
        verifiedBy: admin._id,
        verifiedAt: new Date(),
        folderId: createdFolders["Certificates"],
        isStarred: false,
        isPdf: true,
      },
    ];

    for (let i = 0; i < sampleDocs.length; i++) {
      const docDef = sampleDocs[i];
      const isPdf = docDef.isPdf;
      const ext = isPdf ? ".pdf" : ".png";
      const fileName = `seed_doc_${i + 1}_${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, fileName);

      let buffer;
      if (isPdf) {
        buffer = generateSamplePdf(
          docDef.title,
          `Issued by: ${docDef.issuingAuthority}`,
        );
      } else {
        buffer = Buffer.from(samplePngBase64, "base64");
      }

      fs.writeFileSync(filePath, buffer);

      const doc = await Document.create({
        userId: student._id,
        title: docDef.title,
        category: docDef.category,
        description: docDef.description,
        fileName: fileName,
        originalFileName: `${docDef.title.replace(/[^a-zA-Z0-9]/g, "_")}${ext}`,
        filePath: filePath,
        mimeType: isPdf ? "application/pdf" : "image/png",
        fileSize: buffer.length,
        folderId: docDef.folderId,
        issuingAuthority: docDef.issuingAuthority,
        issueDate: docDef.issueDate,
        expiryDate: docDef.expiryDate || null,
        isIssued: docDef.isIssued,
        verificationStatus: docDef.verificationStatus,
        verificationRemarks: docDef.verificationRemarks,
        verifiedBy: docDef.verifiedBy || null,
        verifiedAt: docDef.verifiedAt || null,
        isStarred: docDef.isStarred,
        isDeleted: false,
      });

      await Activity.create({
        userId: student._id,
        action: "DOCUMENT_UPLOADED",
        description: `Uploaded document "${doc.title}".`,
        documentId: doc._id,
      });

      if (docDef.verificationStatus === "Verified") {
        await Activity.create({
          userId: student._id,
          action: "DOCUMENT_VERIFIED",
          description: `Document "${doc.title}" verified by administration.`,
          documentId: doc._id,
        });
      }
    }
    console.log(
      `[Seed] ${sampleDocs.length} physical documents created and indexed.`,
    );

    // 6. Create notifications for student
    await Notification.create({
      userId: student._id,
      title: "Welcome to DocVault!",
      message:
        "Your personal document vault has been configured and ready for academic review.",
      type: "info",
    });

    await Notification.create({
      userId: student._id,
      title: "Document Verified",
      message:
        "Your B.Tech Degree Certificate has been verified by the administrator.",
      type: "success",
    });

    // 7. Seed one shared document with peerUser
    const aadhaarDoc = await Document.findOne({
      userId: student._id,
      category: "Aadhaar Card",
    });
    if (aadhaarDoc) {
      await SharedDocument.create({
        documentId: aadhaarDoc._id,
        ownerId: student._id,
        recipientId: peerUser._id,
        recipientEmail: peerUser.email,
        shareToken: "demo_aadhaar_share_token_college_demo_2026",
        permission: "download",
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      });

      await Activity.create({
        userId: student._id,
        action: "DOCUMENT_SHARED",
        description: `Shared "${aadhaarDoc.title}" with ${peerUser.email} (download allowed).`,
        documentId: aadhaarDoc._id,
      });
    }

    console.log("[Seed] Database seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("[Seed Error]:", error);
    process.exit(1);
  }
};

seedDatabase();
