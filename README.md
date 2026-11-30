# DocVault – Smart Digital Document Management System

> **Academic College Project** inspired by India's national **DigiLocker** platform, Google Drive, and modern secure cloud vaults. Built with a full-stack MERN (MongoDB, Express.js, React, Node.js) architecture.

---

## 1. Project Introduction & Objectives

**DocVault** is an educational, production-grade digital locker designed to securely store, organize, verify, preview, and share official citizen and student documents (such as Aadhaar Cards, PAN Cards, Driving Licences, University Marksheets, and Degree Certificates).

### Objectives:
- Provide an encrypted digital repository eliminating the requirement for carrying fragile physical paper documents.
- Implement role-based administrative verification simulating university and institutional authentications.
- Ensure strict privacy through authorization middleware, path traversal protections, and random unguessable sharing tokens.
- Deliver an intuitive SaaS user experience inspired by modern banking dashboards, Google Drive, and DigiLocker.

---

## 2. Technology Stack

### Frontend
- **Framework:** React.js 18 with Vite
- **Styling:** Tailwind CSS (Custom theme matching DocVault design system: Primary `#173B67`, Secondary `#2563EB`, AppBg `#F5F7FB`)
- **Routing:** React Router DOM v6
- **HTTP Client:** Axios (with cookie & Bearer token request/response interceptors)
- **Icons:** Lucide React Icons
- **Visualizations:** Recharts (Dynamic category distribution bar chart)
- **Notifications:** React Hot Toast
- **Typography:** Inter & Poppins

### Backend
- **Runtime:** Node.js v26+
- **Web Framework:** Express.js 4.x
- **Authentication:** JSON Web Tokens (JWT) & HTTP-Only Cookies
- **Password Security:** Bcrypt.js salt hashing (10 rounds)
- **File Uploads:** Multer with mime-type checking and secure randomized file naming
- **Validation:** Express Validator
- **Security Headers & Protection:** Helmet.js, CORS, Express Rate Limit
- **Data Persistence:** MongoDB & Mongoose ODM

---

## 3. System Architecture & Security Design

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT (React + Vite)                             |
|  - AuthContext (JWT/Cookie)      - Document Modals (Upload, Share, Viewer, Move)  |
|  - Layout (Navbar & Sidebar)     - Document Grid & List Views                     |
|  - Admin Dashboard & Review      - Notifications Dropdown & Activity Feeds        |
+-----------------------------------------------------------------------------------+
                                          |
                                HTTP / REST API (Port 5000)
                                          |
+-----------------------------------------------------------------------------------+
|                               SERVER (Express.js)                                 |
|  [Helmet] -> [CORS] -> [RateLimiter] -> [CookieParser] -> [Auth & Role Middleware]|
|                                                                                   |
|  Routes:                                                                          |
|  /api/auth         -> Register, Login, Logout, Me, Password Reset                 |
|  /api/documents    -> List, Upload, View, Download, Rename, Star, Soft & Perm Del |
|  /api/folders      -> Create, Rename, Delete, Move Document                       |
|  /api/sharing      -> Create Share Token, List Shares, Public View, Revoke        |
|  /api/dashboard    -> Real Aggregated Statistics, Recents, Audit Feed             |
|  /api/profile      -> Update Profile, Change Password                             |
|  /api/admin        -> Global Metrics, User Management, Verify / Reject Queue      |
|  /api/notifications-> User Notifications, Mark Read                               |
+-----------------------------------------------------------------------------------+
                     |                                       |
                     v                                       v
         +-----------------------+              +-------------------------+
         |   MongoDB Database    |              |   Server File System    |
         |  - Users Collection   |              |   server/uploads/       |
         |  - Documents Collection|             |   - Physical PDFs       |
         |  - Folders Collection |              |   - Physical PNG/JPGs   |
         |  - Shares Collection  |              |   - Path traversal safe |
         |  - Activities & Notifs|              |     streaming & download|
         +-----------------------+              +-------------------------+
```

### Key Security Safeguards
1. **Never Storing Binary Base64 in Database:** Physical files are stored in `server/uploads/` with sanitized timestamped filenames. Only metadata, file path, mime-type, and size are stored in MongoDB.
2. **Access Control & Path Traversal Prevention:** Document streaming (`/api/documents/:id/view`) and download (`/api/documents/:id/download`) verify that `path.resolve(document.filePath)` strictly resides within `uploads/`, and enforce ownership, admin role, or valid non-expired share tokens.
3. **Role Escalation Protection:** Users cannot assign themselves `role: 'admin'` on registration or profile update. Admin access is strictly enforced via `authorize('admin')` middleware.
4. **Two-Tier Recycle Bin:** Deleting a document marks `isDeleted: true`. Physical file deletion only occurs upon explicit permanent deletion confirmation.

---

## 4. Database Schema (Mongoose Models)

1. **User Model (`User.js`):** `fullName`, `email`, `mobile`, `password` (hashed, select: false), `profilePicture`, `role` (`user` | `admin`), timestamps.
2. **Document Model (`Document.js`):** `userId`, `title`, `category`, `description`, `fileName`, `originalFileName`, `filePath`, `mimeType`, `fileSize`, `folderId`, `issuingAuthority`, `issueDate`, `expiryDate`, `isIssued`, `verificationStatus` (`Pending` | `Verified` | `Rejected`), `verificationRemarks`, `verifiedBy`, `isStarred`, `isDeleted`, `deletedAt`, timestamps.
3. **Folder Model (`Folder.js`):** `userId`, `name`, `description`, `color`, timestamps. Compound unique index on `{ userId, name }`.
4. **SharedDocument Model (`SharedDocument.js`):** `documentId`, `ownerId`, `recipientId`, `recipientEmail`, `shareToken` (unique hex), `permission` (`view` | `download`), `expiresAt`, `isRevoked`, timestamps.
5. **Activity Model (`Activity.js`):** `userId`, `action`, `description`, `documentId`, `metadata`, `createdAt`.
6. **Notification Model (`Notification.js`):** `userId`, `title`, `message`, `type`, `isRead`, `link`, `createdAt`.
7. **PasswordResetToken Model (`PasswordResetToken.js`):** `userId`, `tokenHash`, `expiresAt` (TTL auto-cleanup), `createdAt`.

---

## 5. Pre-seeded Examination Accounts

To make practical evaluation seamless, the database contains pre-seeded accounts:

| Role | Email | Password | Pre-loaded Data |
| :--- | :--- | :--- | :--- |
| **Student / User** | `student@docvault.local` | `StudentPassword@123` | 7 physical documents (Aadhaar, PAN, Degree Certificate, Marksheet, etc.), 6 folders, notifications, and sharing history |
| **Administrator** | `admin@docvault.local` | `AdminPassword@123` | Access to admin panel, user management, and verification queue |

*Quick login buttons are also provided directly on the Login page for 1-click evaluation access.*

---

## 6. How to Run the Project Locally

### Prerequisites
- Node.js (v18 or higher)
- MongoDB running locally on port 27017 or a MongoDB Atlas connection string

### Step 1: Clone or Open Project Directory
```bash
cd docvault
```

### Step 2: Configure Environment Variables
Inside `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/docvault
JWT_SECRET=docvault_super_secure_college_project_jwt_secret_key_987654321
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Step 3: Seed Database & Sample Documents
```bash
cd server
npm install
npm run seed
```
*(This automatically creates sample valid PDF and image documents in `server/uploads` and indexes them in MongoDB)*

### Step 4: Run Automated 16-Point Test Suite
```bash
npm test
```
Outputs validation results across all 16 practical examination criteria.

### Step 5: Start Backend Server
```bash
# In server directory:
npm run dev
# Server will listen on http://localhost:5000
```

### Step 6: Start Frontend Client
```bash
# In a new terminal, open client directory:
cd client
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

Open your browser to: **`http://localhost:5173`**

---

## 7. REST API Documentation

### Auth APIs
- `POST /api/auth/register` - Create new student vault account
- `POST /api/auth/login` - Authenticate and receive JWT cookie & token
- `POST /api/auth/logout` - Invalidate session & clear cookies
- `GET /api/auth/me` - Fetch currently authenticated user
- `POST /api/auth/forgot-password` - Generate password reset token
- `POST /api/auth/reset-password` - Reset password with token

### Document APIs
- `GET /api/documents` - Query user documents (filters: category, folder, search, sort, pagination)
- `POST /api/documents/upload` - Multipart file upload (max 10MB; PDF, JPG, PNG)
- `GET /api/documents/:id` - Fetch document metadata
- `GET /api/documents/:id/view` - Protected inline file stream (for PDF viewer & image modal)
- `GET /api/documents/:id/download` - Protected attachment download
- `PUT /api/documents/:id` - Rename or update category, description, and issuing info
- `DELETE /api/documents/:id` - Soft delete (move to Trash)
- `PATCH /api/documents/:id/restore` - Restore document from Trash
- `PATCH /api/documents/:id/star` - Toggle favorite / starred
- `DELETE /api/documents/:id/permanent` - Permanent physical file & database deletion

### Folder APIs
- `GET /api/folders` - Get folders with live document counts and storage size
- `POST /api/folders` - Create custom folder
- `PUT /api/folders/:id` - Rename or change folder accent color
- `DELETE /api/folders/:id` - Delete folder (unlinks documents safely to root)
- `PATCH /api/folders/:id/move-document` - Move document between folders

### Sharing APIs
- `POST /api/sharing` - Create share link or email share with expiry and permissions (`view` / `download`)
- `GET /api/sharing` - List shares created by user & shared with user
- `GET /api/sharing/:token` - Public endpoint to retrieve shared document info
- `DELETE /api/sharing/:id` - Revoke share link immediately

### Dashboard & Profile APIs
- `GET /api/dashboard/stats` - Total documents, verified count, shared count, storage used
- `GET /api/dashboard/recent-documents` - Latest uploaded files
- `GET /api/dashboard/activity` - User audit activity trail
- `GET /api/profile` - User profile details
- `PUT /api/profile` - Update name, contact, profile picture
- `PUT /api/profile/change-password` - Password update with current password validation

### Admin APIs (Role: `admin` only)
- `GET /api/admin/stats` - System-wide user, document, and storage metrics
- `GET /api/admin/users` - Registry of all users and document counts
- `GET /api/admin/documents` - All documents across all users for review
- `PATCH /api/admin/documents/:id/verify` - Mark document as Verified with remarks
- `PATCH /api/admin/documents/:id/reject` - Reject document with remarks
- `GET /api/admin/activities` - Global system audit log

---

## 8. Verification & Test Suite Summary

The automated test script (`npm test`) verifies all 16 evaluation criteria:

| Test Case | Description | Verification Method | Status |
| :--- | :--- | :--- | :--- |
| **TEST 1** | User Registration | Validates MongoDB user creation & password hashing | **PASS** |
| **TEST 2** | User Login | Validates credential comparison & JWT generation | **PASS** |
| **TEST 3** | Upload Real PDF | Multipart file stream with boundary parsing | **PASS** |
| **TEST 4** | Physical File Existence | Confirms file exists on backend disk storage | **PASS** |
| **TEST 5** | MongoDB Metadata | Confirms title, category, mimeType, and size saved | **PASS** |
| **TEST 6** | Document Persistence | Re-queries API to confirm persistent retrieval | **PASS** |
| **TEST 7** | PDF Streaming | Verifies inline PDF stream response header | **PASS** |
| **TEST 8** | File Download | Verifies `Content-Disposition: attachment` | **PASS** |
| **TEST 9** | Document Rename | Verifies database document update | **PASS** |
| **TEST 10** | Folder Organization | Creates folder and moves document into it | **PASS** |
| **TEST 11** | Trash & Restore | Verifies soft-deletion and restoration | **PASS** |
| **TEST 12** | Secure Sharing | Generates unguessable token & verifies permissions | **PASS** |
| **TEST 13** | Admin Verification | Admin review and status update to `Verified` | **PASS** |
| **TEST 14** | Access Isolation | Verifies 403 Forbidden for unauthorized user | **PASS** |
| **TEST 15** | Dashboard Metrics | Real-time MongoDB aggregation of statistics | **PASS** |
| **TEST 16** | Session Invalidation | Validates logout and token clearing | **PASS** |

---

## 9. Academic Disclaimer

This project is an **independent educational implementation** created for academic demonstration, evaluation, and viva examinations. It is inspired by the design and functionality of India's DigiLocker platform, but **does not claim official affiliation with or endorsement by the Government of India, UIDAI, or DigiLocker**.

---

## 10. Future Scope
- Integration with AWS S3 / Google Cloud Storage for cloud blob file distribution.
- OCR (Optical Character Recognition) integration using Tesseract.js to automatically extract document serial numbers and names.
- Zero-Knowledge client-side end-to-end file encryption before dispatching to the server.
- Multi-factor authentication (MFA) via SMS / Authenticator TOTP.
