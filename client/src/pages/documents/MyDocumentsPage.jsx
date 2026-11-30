import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import api from "../../services/api";
import toast from "react-hot-toast";
import { DOCUMENT_CATEGORIES } from "../../utils/formatters";

import {
  LayoutGrid,
  List,
  Search,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import DocumentCard from "../../components/documents/DocumentCard";
import DocumentRow from "../../components/documents/DocumentRow";
import UploadModal from "../../components/documents/UploadModal";
import DocumentViewerModal from "../../components/documents/DocumentViewerModal";
import ShareModal from "../../components/documents/ShareModal";
import EditDocumentModal from "../../components/documents/EditDocumentModal";
import MoveFolderModal from "../../components/documents/MoveFolderModal";
import ConfirmationModal from "../../components/common/ConfirmationModal";

// Stable default filter
const EMPTY_FILTER = {};

const MyDocumentsPage = ({
  customTitle = "My Documents",
  customSubtitle = "View, manage, download, and organize all documents in your vault",
  fixedFilter = EMPTY_FILTER,
}) => {
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState("grid");

  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const [category, setCategory] = useState(searchParams.get("category") || "");

  const [folderId, setFolderId] = useState(searchParams.get("folderId") || "");

  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [selectedDocForView, setSelectedDocForView] = useState(null);
  const [selectedDocForShare, setSelectedDocForShare] = useState(null);
  const [selectedDocForEdit, setSelectedDocForEdit] = useState(null);
  const [selectedDocForMove, setSelectedDocForMove] = useState(null);

  const [docToDelete, setDocToDelete] = useState(null);

  // Stable representation of fixedFilter
  // Prevents repeated effects when parent creates a new object.
  const fixedFilterKey = JSON.stringify(fixedFilter || {});

  // Load folders
  useEffect(() => {
    let active = true;

    const fetchFolders = async () => {
      try {
        const response = await api.get("/folders");

        if (active && response.data.success) {
          setFolders(response.data.data || []);
        }
      } catch (error) {
        console.warn(
          "Folders could not be loaded:",
          error.response?.data?.message || error.message,
        );
      }
    };

    fetchFolders();

    return () => {
      active = false;
    };
  }, []);

  // Fetch Documents
  const fetchDocuments = async () => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: 12,
        sortBy,
        sortOrder,
        ...fixedFilter,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (category) {
        params.category = category;
      }

      if (folderId && folderId !== "null") {
        params.folderId = folderId;
      }

      if (folderId === "null") {
        params.folderId = "";
      }

      const response = await api.get("/documents", {
        params,
      });

      if (response.data.success) {
        // Support both the original backend response
        // and the paginated response format.
        const receivedDocuments =
          response.data.data || response.data.documents || [];

        const receivedTotal =
          response.data.total ??
          response.data.totalDocuments ??
          receivedDocuments.length;

        const receivedPages =
          response.data.pages ?? Math.max(1, Math.ceil(receivedTotal / 12));

        setDocuments(receivedDocuments);
        setTotal(receivedTotal);
        setTotalPages(receivedPages);
      } else {
        setDocuments([]);
        setTotal(0);
        setTotalPages(1);
      }
    } catch (error) {
      console.error(
        "Fetch documents error:",
        error.response?.data || error.message,
      );

      toast.error(error.response?.data?.message || "Failed to load documents.");
    } finally {
      setLoading(false);
    }
  };

  // Load documents when filters change.
  // fixedFilterKey prevents infinite requests caused by
  // newly created objects in parent components.
  useEffect(() => {
    fetchDocuments();
  }, [page, category, folderId, sortBy, sortOrder, fixedFilterKey]);

  // Search
  const handleSearchSubmit = (event) => {
    event.preventDefault();

    if (page !== 1) {
      setPage(1);
    } else {
      fetchDocuments();
    }
  };

  // Toggle Star
  const handleToggleStar = async (doc) => {
    try {
      if (!doc || !doc._id) {
        toast.error("Invalid document.");
        return;
      }

      const response = await api.patch(`/documents/${doc._id}/star`);

      if (response.data.success) {
        const updatedStarStatus = response.data.isStarred;

        setDocuments((previous) =>
          previous.map((item) =>
            item && item._id === doc._id
              ? {
                  ...item,
                  isStarred: updatedStarStatus,
                }
              : item,
          ),
        );

        toast.success(response.data.message || "Star status updated.");
      }
    } catch (error) {
      console.error("Star update error:", error);

      toast.error(
        error.response?.data?.message || "Failed to update star status.",
      );
    }
  };
  // Delete Document
  const handleDeleteConfirm = async () => {
    if (!docToDelete) return;

    try {
      const response = await api.delete(`/documents/${docToDelete._id}`);

      if (response.data.success) {
        toast.success(
          response.data.message || "Document deleted successfully.",
        );

        setDocToDelete(null);

        fetchDocuments();
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Failed to delete document.",
      );
    }
  };

  // Download Document
  const handleDownload = (doc) => {
    window.location.href = `/api/documents/${doc._id}/download`;
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {customTitle}
          </h1>

          <p className="text-xs text-slate-500 mt-1">{customSubtitle}</p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-4 py-2.5 bg-primary hover:bg-primary-light text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        >
          <UploadCloud className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search documents..."
            className="w-full pl-10 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Category */}
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="">All Categories</option>

            {DOCUMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Folder */}
          <select
            value={folderId}
            onChange={(event) => {
              setFolderId(event.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="">All Folders</option>

            <option value="null">Unfiled (Root)</option>

            {folders.map((folder) => (
              <option key={folder._id} value={folder._id}>
                {folder.name}
              </option>
            ))}
          </select>

          {/* Sorting */}
          <select
            value={`${sortBy}:${sortOrder}`}
            onChange={(event) => {
              const [newSortBy, newSortOrder] = event.target.value.split(":");

              setSortBy(newSortBy);
              setSortOrder(newSortOrder);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="createdAt:desc">Newest First</option>

            <option value="createdAt:asc">Oldest First</option>

            <option value="title:asc">Title (A - Z)</option>

            <option value="title:desc">Title (Z - A)</option>

            <option value="fileSize:desc">Largest First</option>

            <option value="fileSize:asc">Smallest First</option>
          </select>

          {/* View Mode */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg ${
                viewMode === "grid"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-400"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg ${
                viewMode === "list"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-400"
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Documents */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <p className="text-slate-500">Loading documents...</p>
        </div>
      ) : documents.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {documents.map((doc) => (
              <DocumentCard
                key={doc._id}
                doc={doc}
                onView={(document) => setSelectedDocForView(document)}
                onDownload={handleDownload}
                onEdit={(document) => setSelectedDocForEdit(document)}
                onShare={(document) => setSelectedDocForShare(document)}
                onMove={(document) => setSelectedDocForMove(document)}
                onToggleStar={handleToggleStar}
                onDelete={(document) => setDocToDelete(document)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3 px-3">Document</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Size</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {documents.map((doc) => (
                    <DocumentRow
                      key={doc._id}
                      doc={doc}
                      onView={(document) => setSelectedDocForView(document)}
                      onDownload={handleDownload}
                      onEdit={(document) => setSelectedDocForEdit(document)}
                      onShare={(document) => setSelectedDocForShare(document)}
                      onMove={(document) => setSelectedDocForMove(document)}
                      onToggleStar={handleToggleStar}
                      onDelete={(document) => setDocToDelete(document)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <UploadCloud className="w-14 h-14 text-slate-300 mx-auto mb-3" />

          <h3 className="text-base font-bold text-slate-900">
            No documents found
          </h3>

          <p className="text-xs text-slate-500 mt-2">
            {search || category || folderId
              ? "No documents match your filters. Try clearing them."
              : "Upload your first document to get started."}
          </p>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="mt-5 px-4 py-2 bg-blue-700 text-white text-xs font-semibold rounded-xl"
          >
            Upload Document
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-200">
          <span className="text-xs text-slate-500">
            Showing {documents.length} of {total} documents
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((previous) => Math.max(previous - 1, 1))}
              disabled={page === 1}
              className="p-2 rounded-lg border disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="text-xs font-semibold">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() =>
                setPage((previous) => Math.min(previous + 1, totalPages))
              }
              disabled={page === totalPages}
              className="p-2 rounded-lg border disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={() => {
          fetchDocuments();
        }}
        defaultFolderId={folderId !== "null" ? folderId : null}
      />

      {/* Document Viewer */}
      {selectedDocForView && (
        <DocumentViewerModal
          isOpen={Boolean(selectedDocForView)}
          onClose={() => setSelectedDocForView(null)}
          document={selectedDocForView}
        />
      )}

      {/* Share Modal */}
      {selectedDocForShare && (
        <ShareModal
          isOpen={Boolean(selectedDocForShare)}
          onClose={() => setSelectedDocForShare(null)}
          document={selectedDocForShare}
        />
      )}

      {/* Edit Modal */}
      {selectedDocForEdit && (
        <EditDocumentModal
          isOpen={Boolean(selectedDocForEdit)}
          onClose={() => setSelectedDocForEdit(null)}
          document={selectedDocForEdit}
          onUpdateSuccess={fetchDocuments}
        />
      )}

      {/* Move Folder Modal */}
      {selectedDocForMove && (
        <MoveFolderModal
          isOpen={Boolean(selectedDocForMove)}
          onClose={() => setSelectedDocForMove(null)}
          document={selectedDocForMove}
          onMoveSuccess={fetchDocuments}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(docToDelete)}
        onClose={() => setDocToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Document"
        message={`Are you sure you want to delete "${docToDelete?.title || docToDelete?.fileName}"?`}
        confirmText="Delete Document"
        isDanger={true}
      />
    </div>
  );
};

export default MyDocumentsPage;
