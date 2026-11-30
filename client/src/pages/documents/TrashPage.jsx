import React, { useState, useEffect } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import DocumentCard from "../../components/documents/DocumentCard";
import ConfirmationModal from "../../components/common/ConfirmationModal";

const TrashPage = () => {
  const [trashedDocs, setTrashedDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [docToRestore, setDocToRestore] = useState(null);
  const [docToPermanentDelete, setDocToPermanentDelete] = useState(null);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);

  // Fetch trashed documents
  const fetchTrash = async () => {
    try {
      setLoading(true);

      const res = await api.get("/documents?trash=true");

      if (res.data.success) {
        setTrashedDocs(res.data.data);
      }
    } catch (err) {
      toast.error("Failed to load trash documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  // Restore document
  const handleRestore = async () => {
    if (!docToRestore) return;

    try {
      const res = await api.patch(`/documents/${docToRestore._id}/restore`);

      if (res.data.success) {
        toast.success(res.data.message);
        setDocToRestore(null);
        fetchTrash();
      }
    } catch (err) {
      toast.error("Failed to restore document");
    }
  };

  // Permanently delete document
  const handlePermanentDelete = async () => {
    if (!docToPermanentDelete) return;

    try {
      const res = await api.delete(
        `/documents/${docToPermanentDelete._id}/permanent`,
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setDocToPermanentDelete(null);
        fetchTrash();
      }
    } catch (err) {
      toast.error("Failed to permanently delete document");
    }
  };

  // Empty entire Trash
  const handleEmptyTrash = async () => {
    try {
      for (const doc of trashedDocs) {
        await api.delete(`/documents/${doc._id}/permanent`);
      }

      toast.success("Recycle bin emptied successfully.");
      setConfirmEmptyTrash(false);
      fetchTrash();
    } catch (err) {
      toast.error("Failed to empty trash completely.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Trash / Recycle Bin
          </h1>

          <p className="text-xs text-slate-500 mt-0.5">
            Documents in Trash are kept safe until you decide to restore or
            permanently erase them
          </p>
        </div>

        {trashedDocs.length > 0 && (
          <button
            onClick={() => setConfirmEmptyTrash(true)}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-statusDanger text-xs font-semibold rounded-xl border border-red-200 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            Empty Trash
          </button>
        )}
      </div>

      {/* Trash List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 animate-pulse h-48"
            />
          ))}
        </div>
      ) : trashedDocs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {trashedDocs.map((doc) => (
            <DocumentCard
              key={doc._id}
              doc={doc}
              isTrashView={true}
              onRestore={(d) => setDocToRestore(d)}
              onPermanentDelete={(d) => setDocToPermanentDelete(d)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-card">
          <Trash2 className="w-12 h-12 text-slate-300 mx-auto mb-3 stroke-1" />

          <h3 className="text-base font-bold text-slate-900">Trash is empty</h3>

          <p className="text-xs text-slate-500 mt-1">
            There are no deleted documents in your recycle bin.
          </p>
        </div>
      )}

      {/* Confirm Restore */}
      <ConfirmationModal
        isOpen={Boolean(docToRestore)}
        onClose={() => setDocToRestore(null)}
        onConfirm={handleRestore}
        title="Restore Document"
        message={`Restore "${docToRestore?.title}" back to your active documents?`}
        confirmText="Restore Document"
        isDanger={false}
      />

      {/* Confirm Permanent Delete */}
      <ConfirmationModal
        isOpen={Boolean(docToPermanentDelete)}
        onClose={() => setDocToPermanentDelete(null)}
        onConfirm={handlePermanentDelete}
        title="Permanently Delete Document"
        message={`WARNING: This will permanently erase "${docToPermanentDelete?.title}" from server disk storage and MongoDB. This action cannot be undone.`}
        confirmText="Erase Permanently"
        isDanger={true}
      />

      {/* Confirm Empty Trash */}
      <ConfirmationModal
        isOpen={confirmEmptyTrash}
        onClose={() => setConfirmEmptyTrash(false)}
        onConfirm={handleEmptyTrash}
        title="Empty Entire Recycle Bin"
        message="Are you sure you want to permanently delete all items in Trash? All physical files will be irreversibly removed from storage."
        confirmText="Empty Trash Now"
        isDanger={true}
      />
    </div>
  );
};

export default TrashPage;
