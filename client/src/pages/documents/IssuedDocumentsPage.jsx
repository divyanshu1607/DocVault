import React from 'react';
import MyDocumentsPage from './MyDocumentsPage';

const IssuedDocumentsPage = () => {
  return (
    <MyDocumentsPage
      customTitle="My Issued Documents"
      customSubtitle="Official credentials and documents issued by recognized authorities (UIDAI, CBSE, Universities, RTO)"
      fixedFilter={{ isIssued: 'true' }}
    />
  );
};

export default IssuedDocumentsPage;
