import React from 'react';
import MyDocumentsPage from './MyDocumentsPage';

const StarredDocumentsPage = () => {
  return (
    <MyDocumentsPage
      customTitle="Starred Documents"
      customSubtitle="Your high-priority, favorite, and frequently accessed documents"
      fixedFilter={{ isStarred: 'true' }}
    />
  );
};

export default StarredDocumentsPage;
