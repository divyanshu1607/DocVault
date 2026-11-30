import React from 'react';
import MyDocumentsPage from './MyDocumentsPage';

const UploadedDocumentsPage = () => {
  return (
    <MyDocumentsPage
      customTitle="My Uploaded Documents"
      customSubtitle="Self-uploaded files, personal scanned papers, bank statements, and utility documents"
      fixedFilter={{ isIssued: 'false' }}
    />
  );
};

export default UploadedDocumentsPage;
