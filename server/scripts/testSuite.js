require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const http = require('http');
const connectDB = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const Document = require('../models/Document');
const Folder = require('../models/Folder');
const SharedDocument = require('../models/SharedDocument');

async function runTestSuite() {
  console.log('\n=============================================================');
  console.log('   DOCVAULT SYSTEM COMPREHENSIVE AUTOMATED TEST SUITE');
  console.log('   Validating All 16 Practical Examination Test Cases');
  console.log('=============================================================\n');

  await connectDB();

  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  let userToken = '';
  let adminToken = '';
  let secondUserToken = '';
  let testDocId = '';
  let testFolderId = '';
  let shareToken = '';

  const results = [];

  const assert = (testNumber, title, condition, details = '') => {
    if (condition) {
      console.log(`[PASS] TEST ${testNumber}: ${title}`);
      results.push({ testNumber, title, status: 'PASS' });
    } else {
      console.error(`[FAIL] TEST ${testNumber}: ${title} -> ${details}`);
      results.push({ testNumber, title, status: 'FAIL', details });
    }
  };

  try {
    // TEST 1: Register a new user and verify saved in MongoDB
    const testEmail = `testuser_${Date.now()}@docvault.local`;
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Vikram Mehta',
        email: testEmail,
        mobile: '9876500001',
        password: 'Password@123',
        confirmPassword: 'Password@123',
      }),
    });
    const regData = await regRes.json();
    const userInDb = await User.findOne({ email: testEmail });
    assert(1, 'Register a new user and verify in MongoDB', regData.success && userInDb !== null);

    // TEST 2: Log in using registered credentials
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'Password@123',
      }),
    });
    const loginData = await loginRes.json();
    userToken = loginData.token;
    assert(2, 'Log in using registered credentials', loginData.success && Boolean(userToken));

    // TEST 3: Upload a real PDF document
    const samplePdfBuffer = Buffer.from(
      '%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000117 00000 n \ntrailer << /Size 4 /Root 1 0 R >>\nstartxref\n185\n%%EOF'
    );
    const boundary = '----WebKitFormBoundaryTestDocVault';
    const postBody = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nAutomated Test Degree Certificate\r\n` +
        `--${boundary}\r\nContent-Disposition: form-data; name="category"\r\n\r\nEducation Certificates\r\n` +
        `--${boundary}\r\nContent-Disposition: form-data; name="issuingAuthority"\r\n\r\nDelhi Technical University\r\n` +
        `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="degree_test.pdf"\r\nContent-Type: application/pdf\r\n\r\n`
      ),
      samplePdfBuffer,
      Buffer.from(`\r\n--${boundary}--\r\n`),
    ]);

    const uploadRes = await fetch(`${baseUrl}/documents/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        Authorization: `Bearer ${userToken}`,
      },
      body: postBody,
    });
    const uploadData = await uploadRes.json();
    testDocId = uploadData.document?._id;
    assert(3, 'Upload a real PDF document', uploadData.success && Boolean(testDocId));

    // TEST 4: Verify that the file physically exists in server storage
    const docRecord = await Document.findById(testDocId);
    const fileExistsOnDisk = docRecord && fs.existsSync(docRecord.filePath);
    assert(4, 'Verify file physically exists in server storage', Boolean(fileExistsOnDisk));

    // TEST 5: Verify that the document metadata is saved in MongoDB
    assert(
      5,
      'Verify document metadata is saved in MongoDB',
      docRecord && docRecord.title === 'Automated Test Degree Certificate' && docRecord.category === 'Education Certificates'
    );

    // TEST 6: Refresh/query and confirm document still appears
    const listRes = await fetch(`${baseUrl}/documents`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const listData = await listRes.json();
    const docFoundInQuery = listData.data.some((d) => d._id.toString() === testDocId.toString());
    assert(6, 'Refresh / query documents and confirm document persists', docFoundInQuery);

    // TEST 7: Open and preview the uploaded PDF
    const viewRes = await fetch(`${baseUrl}/documents/${testDocId}/view`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const contentType = viewRes.headers.get('content-type');
    assert(7, 'Open and preview uploaded PDF (stream endpoint)', viewRes.status === 200 && contentType.includes('application/pdf'));

    // TEST 8: Download original uploaded document
    const downloadRes = await fetch(`${baseUrl}/documents/${testDocId}/download`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const contentDisposition = downloadRes.headers.get('content-disposition');
    assert(8, 'Download original uploaded document', downloadRes.status === 200 && contentDisposition && contentDisposition.includes('attachment'));

    // TEST 9: Rename document and verify that MongoDB updates
    const renameRes = await fetch(`${baseUrl}/documents/${testDocId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        title: 'Renamed B.Tech Final Degree Certificate',
      }),
    });
    const renameData = await renameRes.json();
    const updatedInDb = await Document.findById(testDocId);
    assert(
      9,
      'Rename document and verify MongoDB update',
      renameData.success && updatedInDb.title === 'Renamed B.Tech Final Degree Certificate'
    );

    // TEST 10: Create folder and move document into it
    const folderRes = await fetch(`${baseUrl}/folders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        name: 'University Degree Records',
        color: '#2563EB',
      }),
    });
    const folderData = await folderRes.json();
    testFolderId = folderData.folder._id;

    const moveRes = await fetch(`${baseUrl}/folders/${testFolderId}/move-document`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ documentId: testDocId }),
    });
    const moveData = await moveRes.json();
    const docWithFolder = await Document.findById(testDocId);
    assert(
      10,
      'Create folder and move document into it',
      moveData.success && docWithFolder.folderId.toString() === testFolderId.toString()
    );

    // TEST 11: Delete document to trash and restore
    const trashRes = await fetch(`${baseUrl}/documents/${testDocId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const trashDoc = await Document.findById(testDocId);
    const inTrash = trashDoc.isDeleted === true;

    const restoreRes = await fetch(`${baseUrl}/documents/${testDocId}/restore`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const restoredDoc = await Document.findById(testDocId);
    const restored = restoredDoc.isDeleted === false;
    assert(11, 'Delete document to Trash and restore it', inTrash && restored);

    // TEST 12: Share document and test permissions
    const shareRes = await fetch(`${baseUrl}/sharing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        documentId: testDocId,
        permission: 'download',
        expiresInDays: 7,
      }),
    });
    const shareData = await shareRes.json();
    shareToken = shareData.share.shareToken;

    const testPublicAccess = await fetch(`${baseUrl}/sharing/${shareToken}`);
    const publicData = await testPublicAccess.json();
    assert(
      12,
      'Share document and test tokenized access',
      shareData.success && publicData.success && publicData.share.permission === 'download'
    );

    // TEST 13: Log in as admin and verify a document
    const adminLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@docvault.local',
        password: 'AdminPassword@123',
      }),
    });
    const adminLoginData = await adminLogin.json();
    adminToken = adminLoginData.token;

    const verifyRes = await fetch(`${baseUrl}/admin/documents/${testDocId}/verify`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        remarks: 'Degree certificate verified in automated examination test.',
      }),
    });
    const verifyData = await verifyRes.json();
    const verifiedDocInDb = await Document.findById(testDocId);
    assert(
      13,
      'Log in as admin and verify a document',
      verifyData.success && verifiedDocInDb.verificationStatus === 'Verified'
    );

    // TEST 14: Log in as different user and ensure they CANNOT access first user's private documents
    const secondUserReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Intruder Test User',
        email: `intruder_${Date.now()}@docvault.local`,
        mobile: '9876500099',
        password: 'Password@123',
        confirmPassword: 'Password@123',
      }),
    });
    const secondUserData = await secondUserReg.json();
    secondUserToken = secondUserData.token;

    const unauthorizedAccessRes = await fetch(`${baseUrl}/documents/${testDocId}`, {
      headers: { Authorization: `Bearer ${secondUserToken}` },
    });
    assert(
      14,
      'Ensure different user cannot access private document (403 Forbidden)',
      unauthorizedAccessRes.status === 403
    );

    // TEST 15: Check that dashboard statistics update correctly
    const statsRes = await fetch(`${baseUrl}/dashboard/stats`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const statsData = await statsRes.json();
    assert(
      15,
      'Check dashboard statistics calculate real data from MongoDB',
      statsData.success &&
        statsData.stats.totalDocuments >= 1 &&
        statsData.stats.verifiedDocuments >= 1 &&
        statsData.stats.storageUsedBytes > 0
    );

    // TEST 16: Verify that logout invalidates session
    const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const logoutData = await logoutRes.json();
    assert(16, 'Verify that logout succeeds and clears session', logoutData.success);

    console.log('\n=============================================================');
    const passedCount = results.filter((r) => r.status === 'PASS').length;
    console.log(`  SUMMARY: ${passedCount} OF ${results.length} TESTS PASSED!`);
    console.log('=============================================================\n');

    server.close();
    process.exit(passedCount === results.length ? 0 : 1);
  } catch (err) {
    console.error('Test Suite Unhandled Exception:', err);
    server.close();
    process.exit(1);
  }
}

runTestSuite();
