import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatBytes } from '../../utils/formatters';
import {
  FolderOpen,
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  ArrowRight,
  FolderPlus,
  Files,
  X,
} from 'lucide-react';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const PRESET_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];

const FoldersPage = () => {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#2563EB');
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [folderToDelete, setFolderToDelete] = useState(null);

  const fetchFolders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/folders');
      if (res.data.success) {
        setFolders(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load folders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFolders();
  }, []);

  const openCreateModal = () => {
    setEditingFolder(null);
    setName('');
    setDescription('');
    setColor('#2563EB');
    setIsModalOpen(true);
  };

  const openEditModal = (folder) => {
    setEditingFolder(folder);
    setName(folder.name);
    setDescription(folder.description || '');
    setColor(folder.color || '#2563EB');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Folder name is required.');
      return;
    }

    try {
      setSubmitting(true);
      if (editingFolder) {
        const res = await api.put(`/folders/${editingFolder._id}`, {
          name: name.trim(),
          description: description.trim(),
          color,
        });
        if (res.data.success) {
          toast.success('Folder updated successfully!');
        }
      } else {
        const res = await api.post('/folders', {
          name: name.trim(),
          description: description.trim(),
          color,
        });
        if (res.data.success) {
          toast.success('Folder created successfully!');
        }
      }
      setIsModalOpen(false);
      fetchFolders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save folder.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!folderToDelete) return;
    try {
      const res = await api.delete(`/folders/${folderToDelete._id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setFolderToDelete(null);
        fetchFolders();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete folder.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Folders & Organization</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Group your documents into structured categories without risking data loss
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-primary hover:bg-primary-light text-white text-xs font-semibold rounded-xl shadow-md shadow-primary/20 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Folder
        </button>
      </div>

      {/* Folders Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200/80 animate-pulse h-40" />
          ))}
        </div>
      ) : folders.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {folders.map((folder) => (
            <div
              key={folder._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: folder.color || '#2563EB' }}
                  >
                    <FolderOpen className="w-6 h-6" />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(folder)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Edit Folder"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setFolderToDelete(folder)}
                      className="p-1.5 text-slate-400 hover:text-statusDanger hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mt-3 group-hover:text-secondary transition-colors">
                  {folder.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {folder.description || 'No folder description provided.'}
                </p>
              </div>

              <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
                  <Files className="w-3.5 h-3.5 text-slate-400" />
                  {folder.documentCount || 0} documents &bull; {formatBytes(folder.totalSize || 0)}
                </span>

                <Link
                  to={`/documents?folderId=${folder._id}`}
                  className="text-xs text-secondary font-semibold hover:underline flex items-center gap-1"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-card">
          <FolderPlus className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-1" />
          <h3 className="text-base font-bold text-slate-900">No folders created</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Create folders like "Personal", "Education", and "Identity" to organize your documents.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-light"
          >
            Create Your First Folder
          </button>
        </div>
      )}

      {/* Create / Edit Folder Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-secondary flex items-center justify-center">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-slate-900 text-base">
                  {editingFolder ? 'Edit Folder' : 'Create New Folder'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Folder Name <span className="text-statusDanger">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Identity Documents"
                  required
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of documents stored inside..."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Folder Accent Color</label>
                <div className="flex items-center gap-2">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        color === c ? 'scale-125 ring-2 ring-offset-2 ring-slate-400' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-light disabled:opacity-50 rounded-xl shadow-md shadow-primary/20 transition-all flex items-center gap-2"
                >
                  {submitting && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  {editingFolder ? 'Save Changes' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Folder Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(folderToDelete)}
        onClose={() => setFolderToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Folder"
        message={`Are you sure you want to delete folder "${folderToDelete?.name}"? Don't worry: your documents will NOT be deleted, but will be safely preserved in root unfiled documents.`}
        confirmText="Delete Folder (Preserve Documents)"
        isDanger={true}
      />
    </div>
  );
};

export default FoldersPage;
