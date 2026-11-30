import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDate, formatBytes, DOCUMENT_CATEGORIES } from '../../utils/formatters';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  FileText,
  Building2,
  X,
} from 'lucide-react';
import DocumentViewerModal from '../../components/documents/DocumentViewerModal';

const AdminVerificationPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [documents, setDocuments] = useState([]);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedDocForPreview, setSelectedDocForPreview] = useState(null);
  const [docToVerify, setDocToVerify] = useState(null);
  const [docToReject, setDocToReject] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/admin/documents', { params });
      if (res.data.success) {
        setDocuments(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load documents for verification');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [statusFilter, categoryFilter]);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!docToVerify) return;
    try {
      setActionLoading(true);
      const res = await api.patch(`/admin/documents/${docToVerify._id}/verify`, {
        remarks: remarks.trim() || 'Document details and issuing credentials verified in academic simulation.',
      });

      if (res.data.success) {
        toast.success(`Verified: "${docToVerify.title}"`);
        setDocToVerify(null);
        setRemarks('');
        fetchDocuments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to verify document.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!docToReject) return;
    if (!remarks.trim()) {
      toast.error('Remarks are required when rejecting verification.');
      return;
    }

    try {
      setActionLoading(true);
      const res = await api.patch(`/admin/documents/${docToReject._id}/reject`, {
        remarks: remarks.trim(),
      });

      if (res.data.success) {
        toast.success(`Marked as Rejected: "${docToReject.title}"`);
        setDocToReject(null);
        setRemarks('');
        fetchDocuments();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject document.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Document Verification Center
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review, authenticate, or reject user-submitted identification documents and academic marksheets
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-card flex flex-col md:flex-row gap-3 items-center justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchDocuments();
          }}
          className="relative w-full md:w-72"
        >
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents or issuer..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 text-slate-700 font-medium"
          >
            <option value="">All Verification Statuses</option>
            <option value="Pending">Pending Review</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 text-slate-700 font-medium"
          >
            <option value="">All Categories</option>
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents Review Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Document Title</th>
                <th className="py-3.5 px-4">Owner (Student)</th>
                <th className="py-3.5 px-4">Issuing Authority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Uploaded</th>
                <th className="py-3.5 px-4 text-right">Verification Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">Loading documents queue...</td>
                </tr>
              ) : documents.length > 0 ? (
                documents.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{doc.title}</p>
                      <p className="text-[11px] text-slate-400">{doc.category} &bull; {formatBytes(doc.fileSize)}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{doc.userId?.fullName || 'User'}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{doc.userId?.email}</p>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {doc.issuingAuthority ? (
                        <span className="flex items-center gap-1.5 font-medium text-slate-800">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {doc.issuingAuthority}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Self Uploaded</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {doc.verificationStatus === 'Verified' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-statusSuccess border border-green-200">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : doc.verificationStatus === 'Rejected' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-statusDanger border border-red-200">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-statusWarning border border-amber-200">
                          <Clock className="w-3 h-3" /> Pending Review
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {formatDate(doc.createdAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Preview */}
                        <button
                          onClick={() => setSelectedDocForPreview(doc)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                          title="Preview Document"
                        >
                          <Eye className="w-3.5 h-3.5" /> Preview
                        </button>

                        {/* Verify Button */}
                        <button
                          onClick={() => {
                            setDocToVerify(doc);
                            setRemarks('Credentials and serial code verified against institution registry.');
                          }}
                          className="px-2.5 py-1.5 bg-green-50 hover:bg-green-100 text-statusSuccess rounded-lg text-xs font-semibold flex items-center gap-1 border border-green-200 transition-colors"
                          title="Mark Verified"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                        </button>

                        {/* Reject Button */}
                        <button
                          onClick={() => {
                            setDocToReject(doc);
                            setRemarks('');
                          }}
                          className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-statusDanger rounded-lg text-xs font-semibold flex items-center gap-1 border border-red-200 transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No documents found for this criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verify Remarks Modal */}
      {docToVerify && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-statusSuccess" />
                <h3 className="font-bold text-slate-900 text-base">Verify Document</h3>
              </div>
              <button onClick={() => setDocToVerify(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifySubmit} className="mt-4 space-y-4">
              <p className="text-xs text-slate-600">
                You are marking <strong className="text-slate-900">"{docToVerify.title}"</strong> as Verified.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Verification Remarks</label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add academic verification remarks..."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDocToVerify(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-statusSuccess hover:bg-green-700 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  {actionLoading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  Confirm Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Remarks Modal */}
      {docToReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <XCircle className="w-5 h-5 text-statusDanger" />
                <h3 className="font-bold text-slate-900 text-base">Reject Document Verification</h3>
              </div>
              <button onClick={() => setDocToReject(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-slate-600">
                Rejecting verification for <strong className="text-slate-900">"{docToReject.title}"</strong>. The student will be notified.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason / Rejection Remarks <span className="text-statusDanger">*</span>
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Scanned document is blurry, or issuing authority stamp is missing..."
                  required
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDocToReject(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-statusDanger hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  {actionLoading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  Submit Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Document Viewer Modal */}
      {selectedDocForPreview && (
        <DocumentViewerModal
          isOpen={Boolean(selectedDocForPreview)}
          onClose={() => setSelectedDocForPreview(null)}
          document={selectedDocForPreview}
        />
      )}
    </div>
  );
};

export default AdminVerificationPage;
