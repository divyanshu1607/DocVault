import React from 'react';
import MyDocumentsPage from './MyDocumentsPage';

const RecentDocumentsPage = () => {
  return (
    <MyDocumentsPage
      customTitle="Recent Documents"
      customSubtitle="Chronological history of recently uploaded, edited, or accessed credentials"
      fixedFilter={{ sortBy: 'createdAt', sortOrder: 'desc' }}
    />
  );
};

export default RecentDocumentsPage;
