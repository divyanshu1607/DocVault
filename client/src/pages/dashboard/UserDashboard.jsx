import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatBytes, formatDate, formatDateTime } from '../../utils/formatters';
import {
  FileText,
  ShieldCheck,
  Share2,
  HardDrive,
  UploadCloud,
  FolderOpen,
  Clock,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Award,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

import DocumentCard from '../../components/documents/DocumentCard';
import UploadModal from '../../components/documents/UploadModal';
import DocumentViewerModal from '../../components/documents/DocumentViewerModal';
import ShareModal from '../../components/documents/ShareModal';
import EditDocumentModal from '../../components/documents/EditDocumentModal';
import MoveFolderModal from '../../components/documents/MoveFolderModal';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const CHART_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];

const UserDashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [recentDocs, setRecentDocs] = useState([]);
  const [activities, setActivities] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedDocForView, setSelectedDocForView] = useState(null);
  const [selectedDocForShare, setSelectedDocForShare] = useState(null);
  const [selectedDocForEdit, setSelectedDocForEdit] = useState(null);
  const [selectedDocForMove, setSelectedDocForMove] = useState(null);
  const [docToDelete, setDocToDelete] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, docsRes, actRes, foldRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/recent-documents'),
        api.get('/dashboard/activity'),
        api.get('/folders'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (docsRes.data.success) setRecentDocs(docsRes.data.data);
      if (actRes.data.success) setActivities(actRes.data.data);
      if (foldRes.data.success) setFolders(foldRes.data.data);
    } catch (err) {
      toast.error('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUploadSuccess = () => {
    fetchDashboardData();
  };

  const handleToggleStar = async (doc) => {
    try {
      const res = await api.patch(`/documents/${doc._id}/star`);
      if (res.data.success) {
        setRecentDocs((prev) =>
          prev.map((d) => (d._id === doc._id ? { ...d, isStarred: res.data.isStarred } : d))
        );
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error('Failed to update starred status');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!docToDelete) return;
    try {
      const res = await api.delete(`/documents/${docToDelete._id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setDocToDelete(null);
        fetchDashboardData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to move document to trash');
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-primary-light rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-medium mb-3 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Digital Document Vault Ready</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.fullName || 'User'}!
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
            Manage your personal identity credentials, university marksheets, and verified certificates in one secure place.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-4 py-2.5 bg-secondary hover:bg-secondary-light text-white text-xs font-semibold rounded-xl shadow-md shadow-secondary/30 transition-all flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" /> Quick Document Upload
            </button>
            <Link
              to="/documents"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-2 backdrop-blur-sm"
            >
              <FileCheck2 className="w-4 h-4" /> Browse Vault
            </Link>
          </div>
        </div>

        {/* Decorative background shapes */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-20 top-4 w-32 h-32 bg-secondary/20 rounded-full blur-xl pointer-events-none" />
      </div>

      {/* 4 Interactive Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Documents */}
        <Link
          to="/documents"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-blue-200 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Documents</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
            {stats?.totalDocuments ?? 0}
          </p>
          <div className="mt-2 flex items-center text-[11px] text-slate-400 font-medium">
            <span>Non-deleted records in vault</span>
          </div>
        </Link>

        {/* Verified Documents */}
        <Link
          to="/documents?status=Verified"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-green-200 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Verified Documents</span>
            <div className="w-10 h-10 rounded-xl bg-green-50 text-statusSuccess flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-statusSuccess mt-3">
            {stats?.verifiedDocuments ?? 0}
          </p>
          <div className="mt-2 flex items-center text-[11px] text-slate-400 font-medium">
            <span>{stats?.pendingDocuments ?? 0} pending review</span>
          </div>
        </Link>

        {/* Shared Documents */}
        <Link
          to="/shared-documents"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-indigo-200 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Shared Documents</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Share2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
            {stats?.sharedDocuments ?? 0}
          </p>
          <div className="mt-2 flex items-center text-[11px] text-slate-400 font-medium">
            <span>Active share links & recipients</span>
          </div>
        </Link>

        {/* Storage Used */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Storage Used</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-statusWarning flex items-center justify-center">
              <HardDrive className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
            {formatBytes(stats?.storageUsedBytes ?? 0)}
          </p>
          {/* Storage usage progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>{stats?.storagePercentage ?? 0}% of 1 GB</span>
              <span>1 GB Quota</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all duration-500"
                style={{ width: `${Math.max(stats?.storagePercentage ?? 1, 2)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Category Overview Chart & Quick Access Folders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Document Category Overview</h3>
              <p className="text-xs text-slate-400">Distribution of registered documents by classification</p>
            </div>
            <span className="text-xs text-secondary font-semibold flex items-center gap-1">
              <TrendingUp className="w-4 h-4" /> Live Mongo Stats
            </span>
          </div>

          {stats?.categoryOverview && stats.categoryOverview.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryOverview} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white text-xs p-2.5 rounded-xl shadow-lg border border-slate-700">
                            <p className="font-bold">{data.name}</p>
                            <p className="text-slate-300 mt-1">Documents: <span className="font-mono text-white">{data.count}</span></p>
                            <p className="text-slate-300">Size: <span className="font-mono text-white">{formatBytes(data.size)}</span></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {stats.categoryOverview.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-xs">
              <FileText className="w-8 h-8 mb-2 stroke-1" />
              <span>No documents uploaded yet to generate statistics</span>
            </div>
          )}
        </div>

        {/* Quick Access Folders */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">Quick Folders</h3>
              <Link to="/folders" className="text-xs text-secondary hover:underline font-semibold">
                View All
              </Link>
            </div>

            <div className="space-y-2.5">
              {folders.slice(0, 5).map((folder) => (
                <Link
                  key={folder._id}
                  to={`/documents?folderId=${folder._id}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs shadow-sm"
                      style={{ backgroundColor: folder.color || '#2563EB' }}
                    >
                      <FolderOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-secondary transition-colors">
                        {folder.name}
                      </p>
                      <p className="text-[10px] text-slate-400">{folder.documentCount || 0} files stored</p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 transition-colors" />
                </Link>
              ))}

              {folders.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  <FolderOpen className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <span>No folders created yet</span>
                </div>
              )}
            </div>
          </div>

          <Link
            to="/folders"
            className="mt-4 w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl text-center transition-colors block border border-slate-200"
          >
            Manage Folders
          </Link>
        </div>
      </div>

      {/* Recently Uploaded Documents Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">Recently Uploaded Documents</h3>
            <p className="text-xs text-slate-400">Quick access to the latest files in your personal vault</p>
          </div>
          <Link
            to="/documents"
            className="text-xs text-secondary hover:underline font-semibold flex items-center gap-1"
          >
            <span>View All Documents</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentDocs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {recentDocs.map((doc) => (
              <DocumentCard
                key={doc._id}
                doc={doc}
                onView={(d) => setSelectedDocForView(d)}
                onDownload={(d) => {
                  window.location.href = `/api/documents/${d._id}/download`;
                }}
                onEdit={(d) => setSelectedDocForEdit(d)}
                onShare={(d) => setSelectedDocForShare(d)}
                onMove={(d) => setSelectedDocForMove(d)}
                onToggleStar={handleToggleStar}
                onDelete={(d) => setDocToDelete(d)}
              />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <UploadCloud className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-1" />
            <h4 className="text-sm font-semibold text-slate-800">Your vault is empty</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Upload your first Aadhaar Card, Degree Certificate, or PAN Card to start securing your credentials.
            </p>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-light shadow-md shadow-primary/20"
            >
              Upload Document Now
            </button>
          </div>
        )}
      </div>

      {/* Recent Activity Feed */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-slate-400" />
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">Audit Log & Recent Activity</h3>
          </div>
          <span className="text-[11px] text-slate-400">Recorded in MongoDB</span>
        </div>

        <div className="divide-y divide-slate-100">
          {activities.length > 0 ? (
            activities.map((act) => (
              <div key={act._id} className="py-3 flex items-start gap-3 text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800">{act.description}</p>
                  <span className="text-[10px] text-slate-400">{formatDateTime(act.createdAt)}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded">
                  {act.action}
                </span>
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-xs text-slate-400">No activity recorded yet.</p>
          )}
        </div>
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />

      {selectedDocForView && (
        <DocumentViewerModal
          isOpen={Boolean(selectedDocForView)}
          onClose={() => setSelectedDocForView(null)}
          document={selectedDocForView}
        />
      )}

      {selectedDocForShare && (
        <ShareModal
          isOpen={Boolean(selectedDocForShare)}
          onClose={() => setSelectedDocForShare(null)}
          document={selectedDocForShare}
        />
      )}

      {selectedDocForEdit && (
        <EditDocumentModal
          isOpen={Boolean(selectedDocForEdit)}
          onClose={() => setSelectedDocForEdit(null)}
          document={selectedDocForEdit}
          onUpdateSuccess={() => fetchDashboardData()}
        />
      )}

      {selectedDocForMove && (
        <MoveFolderModal
          isOpen={Boolean(selectedDocForMove)}
          onClose={() => setSelectedDocForMove(null)}
          document={selectedDocForMove}
          onMoveSuccess={() => fetchDashboardData()}
        />
      )}

      <ConfirmationModal
        isOpen={Boolean(docToDelete)}
        onClose={() => setDocToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Move to Trash"
        message={`Are you sure you want to move "${docToDelete?.title}" to Trash? You can restore it later if needed.`}
        confirmText="Move to Trash"
        isDanger={true}
      />
    </div>
  );
};

export default UserDashboard;
