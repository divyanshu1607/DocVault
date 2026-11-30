import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";

// Public pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import PublicSharePage from "./pages/sharing/PublicSharePage";

// User Dashboard
import UserDashboard from "./pages/dashboard/UserDashboard";

// Document pages
import MyDocumentsPage from "./pages/documents/MyDocumentsPage";
import IssuedDocumentsPage from "./pages/documents/IssuedDocumentsPage";
import UploadedDocumentsPage from "./pages/documents/UploadedDocumentsPage";
import StarredDocumentsPage from "./pages/documents/StarredDocumentsPage";
import RecentDocumentsPage from "./pages/documents/RecentDocumentsPage";
import TrashPage from "./pages/documents/TrashPage";

// Other user pages
import FoldersPage from "./pages/folders/FoldersPage";
import SharedDocumentsPage from "./pages/sharing/SharedDocumentsPage";
import ProfilePage from "./pages/profile/ProfilePage";
import HelpSupportPage from "./pages/HelpSupportPage";
import NotificationsPage from "./pages/NotificationsPage";

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontSize: "12px",
            borderRadius: "12px",
            background: "#1e293b",
            color: "#fff",
            boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.2)",
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/share/:token" element={<PublicSharePage />} />

        {/* Protected User Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<UserDashboard />} />

          <Route path="/documents" element={<MyDocumentsPage />} />

          <Route path="/documents/issued" element={<IssuedDocumentsPage />} />

          <Route
            path="/documents/uploaded"
            element={<UploadedDocumentsPage />}
          />

          <Route path="/documents/starred" element={<StarredDocumentsPage />} />

          <Route path="/documents/recent" element={<RecentDocumentsPage />} />

          <Route path="/folders" element={<FoldersPage />} />

          <Route path="/shared-documents" element={<SharedDocumentsPage />} />

          <Route path="/trash" element={<TrashPage />} />

          <Route path="/notifications" element={<NotificationsPage />} />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/help" element={<HelpSupportPage />} />
        </Route>

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
