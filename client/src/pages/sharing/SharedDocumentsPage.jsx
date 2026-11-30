import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatBytes, formatDate } from '../../utils/formatters';
import {
  Share2,
  Copy,
  Check,
  Trash2,
  Eye,
  Download,
  Clock,
  User,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import DocumentViewerModal from '../../components/documents/DocumentViewerModal';

const SharedDocumentsPage = () => {
  const [activeTab, setActiveTab] = useState('byMe'); // 'byMe' | 'withMe'
  const [sharedByMe, setSharedByMe] = useState([]);
  const [sharedWithMe, setSharedWithMe] = useState([]);
  const [loading, setLoading] = useState(true);

  const [copiedId, setCopiedId] = useState(null);
  const [shareToRevoke, setShareToRevoke] = useState(null);
  const [selectedDocForView, setSelectedDocForView] = useState(null);

  const fetchShares = async () => {
    try {
      setLoading(true);
      const res = await api.get('/sharing');
      if (res.data.success) {
        setSharedByMe(res.data.sharedByMe);
        setSharedWithMe(res.data.sharedWithMe);
      }
    } catch (err) {
      toast.error('Failed to load shared documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShares();
  }, []);

  const handleCopyLink = (token, shareId) => {
    const url = `${window.location.origin}/share/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(shareId);
    toast.success('Share link copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleRevokeConfirm = async () => {
    if (!shareToRevoke) return;
    try {
      const res = await api.delete(`/sharing/${shareToRevoke._id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setShareToRevoke(null);
        fetchShares();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke share link.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Shared Documents</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage secure external share links and review documents shared with your account
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('byMe')}
          className={`pb-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'byMe'
              ? 'border-secondary text-secondary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Shared by Me</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-50 text-secondary">
            {sharedByMe.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('withMe')}
          className={`pb-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'withMe'
              ? 'border-secondary text-secondary'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Shared with Me</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600">
            {sharedWithMe.length}
          </span>
        </button>
      </div>

      {/* Content based on tab */}
      {loading ? (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 animate-pulse h-48" />
      ) : activeTab === 'byMe' ? (
        sharedByMe.length > 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Document</th>
                    <th className="py-3 px-4">Recipient</th>
                    <th className="py-3 px-4">Permission</th>
                    <th className="py-3 px-4">Expires</th>
                    <th className="py-3 px-4">Created</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sharedByMe.map((item) => {
                    const isExpired = item.expiresAt && new Date(item.expiresAt) < new Date();
                    return (
                      <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{item.documentId?.title || 'Document'}</p>
                          <p className="text-[11px] text-slate-400">{item.documentId?.category}</p>
                        </td>

                        <td className="py-3.5 px-4 text-slate-600">
                          {item.recipientEmail ? (
                            <span className="font-medium text-slate-800">{item.recipientEmail}</span>
                          ) : (
                            <span className="text-slate-400 italic">Anyone with link</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              item.permission === 'download'
                                ? 'bg-blue-50 text-secondary'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {item.permission === 'download' ? 'View & Download' : 'View Only'}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          {isExpired ? (
                            <span className="text-statusDanger font-medium text-[11px]">Expired</span>
                          ) : item.expiresAt ? (
                            <span className="text-slate-600 text-[11px]">{formatDate(item.expiresAt)}</span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">Never</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleCopyLink(item.shareToken, item._id)}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                              title="Copy Share Link"
                            >
                              {copiedId === item._id ? (
                                <Check className="w-3.5 h-3.5 text-statusSuccess" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedId === item._id ? 'Copied' : 'Link'}</span>
                            </button>

                            <button
                              onClick={() => setShareToRevoke(item)}
                              className="p-1.5 text-slate-400 hover:text-statusDanger hover:bg-red-50 rounded-lg transition-colors"
                              title="Revoke Share Access"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-card">
            <Share2 className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-1" />
            <h3 className="text-base font-bold text-slate-900">No active shares</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You haven't shared any documents yet. Use the share button on any document card to generate a secure link.
            </p>
          </div>
        )
      ) : (
        /* Shared with me */
        sharedWithMe.length > 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Document</th>
                    <th className="py-3 px-4">Shared By</th>
                    <th className="py-3 px-4">Permission</th>
                    <th className="py-3 px-4">Shared On</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sharedWithMe.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{item.documentId?.title || 'Document'}</p>
                        <p className="text-[11px] text-slate-400">{item.documentId?.category}</p>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700">
                        <span className="font-semibold text-slate-900">{item.ownerId?.fullName}</span>
                        <span className="text-[10px] text-slate-400 block">{item.ownerId?.email}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            item.permission === 'download'
                              ? 'bg-blue-50 text-secondary'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.permission === 'download' ? 'View & Download' : 'View Only'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {formatDate(item.createdAt)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedDocForView(item.documentId)}
                            className="px-2.5 py-1.5 bg-secondary text-white hover:bg-secondary-light rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                          {item.permission === 'download' && (
                            <a
                              href={`/api/documents/${item.documentId?._id}/download`}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
                            >
                              <Download className="w-3.5 h-3.5" /> Download
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-card">
            <User className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-1" />
            <h3 className="text-base font-bold text-slate-900">No documents shared with you</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              When other registered DocVault users share documents with your email, they will appear here.
            </p>
          </div>
        )
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(shareToRevoke)}
        onClose={() => setShareToRevoke(null)}
        onConfirm={handleRevokeConfirm}
        title="Revoke Share Link"
        message="Are you sure you want to revoke access to this document? Anyone with this link will no longer be able to view or download it."
        confirmText="Revoke Access"
        isDanger={true}
      />

      {/* Document Viewer Modal */}
      {selectedDocForView && (
        <DocumentViewerModal
          isOpen={Boolean(selectedDocForView)}
          onClose={() => setSelectedDocForView(null)}
          document={selectedDocForView}
        />
      )}
    </div>
  );
};

export default SharedDocumentsPage;
