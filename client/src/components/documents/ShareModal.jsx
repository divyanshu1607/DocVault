import React, { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Share2, X, Copy, Check, ShieldCheck, Mail, Link as LinkIcon, Clock } from 'lucide-react';

const ShareModal = ({ isOpen, onClose, document }) => {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [expiresInDays, setExpiresInDays] = useState('7');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !document) return null;

  const handleCreateShare = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post('/sharing', {
        documentId: document._id,
        recipientEmail: recipientEmail.trim(),
        permission,
        expiresInDays: expiresInDays ? parseInt(expiresInDays, 10) : null,
      });

      if (res.data.success) {
        setGeneratedUrl(res.data.shareUrl);
        toast.success(
          recipientEmail.trim()
            ? `Document shared with ${recipientEmail.trim()}!`
            : 'Unique sharing link generated!'
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create share link.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (generatedUrl) {
      navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      toast.success('Share link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleClose = () => {
    setRecipientEmail('');
    setPermission('view');
    setExpiresInDays('7');
    setGeneratedUrl('');
    setCopied(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-secondary flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">Share Document</h2>
              <p className="text-xs text-slate-500 truncate max-w-xs">{document.title}</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!generatedUrl ? (
          <form onSubmit={handleCreateShare} className="mt-5 space-y-4">
            {/* Recipient Email (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recipient Email Address <span className="text-slate-400 font-normal">(Optional for direct sharing)</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="e.g. colleague@university.edu"
                  className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Leave blank to create a unique link that can be shared with anyone.
              </p>
            </div>

            {/* Permission Option */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Access Permission</label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer text-xs transition-all ${
                    permission === 'view'
                      ? 'border-secondary bg-blue-50/50 text-secondary font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="permission"
                    value="view"
                    checked={permission === 'view'}
                    onChange={() => setPermission('view')}
                    className="sr-only"
                  />
                  <span>View Only (No Download)</span>
                </label>

                <label
                  className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer text-xs transition-all ${
                    permission === 'download'
                      ? 'border-secondary bg-blue-50/50 text-secondary font-semibold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="permission"
                    value="download"
                    checked={permission === 'download'}
                    onChange={() => setPermission('download')}
                    className="sr-only"
                  />
                  <span>View & Download</span>
                </label>
              </div>
            </div>

            {/* Expiration selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Link Expiration</label>
              <select
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
              >
                <option value="1">Expires in 24 Hours</option>
                <option value="7">Expires in 7 Days</option>
                <option value="30">Expires in 30 Days</option>
                <option value="">Never Expires (Permanent until revoked)</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-light disabled:opacity-50 rounded-xl shadow-md shadow-primary/20 transition-all flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Create Share Link'
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Generated URL view */
          <div className="mt-5 space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-statusSuccess shrink-0" />
              <div>
                <p className="text-xs font-bold text-green-900">Secure Sharing Link Created</p>
                <p className="text-[11px] text-green-700 mt-0.5">
                  Anyone with this unique link can access the document according to your granted permissions.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">Link URL</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={generatedUrl}
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-700 select-all"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-4 py-2 bg-secondary hover:bg-secondary-light text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-light rounded-xl transition-all"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareModal;
