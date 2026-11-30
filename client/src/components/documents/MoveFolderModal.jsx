import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FolderInput, X, Folder } from 'lucide-react';

const MoveFolderModal = ({ isOpen, onClose, document, onMoveSuccess }) => {
  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      api.get('/folders').then((res) => {
        if (res.data.success) {
          setFolders(res.data.data);
        }
      }).catch(() => {});
      setSelectedFolderId(document?.folderId?._id || document?.folderId || '');
    }
  }, [isOpen, document]);

  if (!isOpen || !document) return null;

  const handleMove = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const target = selectedFolderId || 'root';
      const res = await api.patch(`/folders/${target}/move-document`, {
        documentId: document._id,
      });

      if (res.data.success) {
        toast.success(res.data.message);
        onMoveSuccess(res.data.document);
        onClose();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to move document.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-secondary flex items-center justify-center">
              <FolderInput className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Move to Folder</h2>
              <p className="text-[11px] text-slate-500 truncate max-w-[180px]">{document.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleMove} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Destination</label>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              <label
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  selectedFolderId === ''
                    ? 'border-secondary bg-blue-50/50 font-semibold text-secondary'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="folder"
                  value=""
                  checked={selectedFolderId === ''}
                  onChange={() => setSelectedFolderId('')}
                  className="sr-only"
                />
                <Folder className="w-4 h-4 text-slate-400" />
                <span>Root / Unfiled Documents</span>
              </label>

              {folders.map((f) => (
                <label
                  key={f._id}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedFolderId === f._id
                      ? 'border-secondary bg-blue-50/50 font-semibold text-secondary'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="folder"
                    value={f._id}
                    checked={selectedFolderId === f._id}
                    onChange={() => setSelectedFolderId(f._id)}
                    className="sr-only"
                  />
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: f.color || '#2563EB' }} />
                  <span className="truncate">{f.name}</span>
                  <span className="ml-auto text-[10px] text-slate-400">{f.documentCount || 0} docs</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary-light rounded-xl shadow-sm"
            >
              Move Document
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MoveFolderModal;
