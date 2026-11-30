import React, { useState } from 'react';
import { formatBytes, formatDate } from '../../utils/formatters';
import {
  FileText,
  Image as ImageIcon,
  MoreVertical,
  Eye,
  Download,
  Edit,
  Star,
  FolderInput,
  Share2,
  Trash2,
  RotateCcw,
  ShieldCheck,
  Clock,
  AlertCircle,
} from 'lucide-react';

const DocumentRow = ({
  doc,
  onView,
  onDownload,
  onEdit,
  onShare,
  onMove,
  onToggleStar,
  onDelete,
  onRestore,
  onPermanentDelete,
  isTrashView = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const isPdf = doc.mimeType === 'application/pdf';
  const isImage = doc.mimeType?.startsWith('image/');

  return (
    <tr className="hover:bg-slate-50/80 transition-colors border-b border-slate-100 last:border-b-0 text-xs">
      {/* Star */}
      <td className="py-3 px-3 w-10 text-center">
        {!isTrashView && (
          <button
            onClick={() => onToggleStar && onToggleStar(doc)}
            className={`p-1 rounded transition-colors ${
              doc.isStarred ? 'text-amber-400 hover:text-amber-500' : 'text-slate-300 hover:text-slate-500'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
          </button>
        )}
      </td>

      {/* Document Name & Type */}
      <td className="py-3 px-4">
        <div
          onClick={() => !isTrashView && onView && onView(doc)}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            {isPdf ? (
              <FileText className="w-4 h-4 text-red-500" />
            ) : isImage ? (
              <ImageIcon className="w-4 h-4 text-blue-500" />
            ) : (
              <FileText className="w-4 h-4 text-slate-500" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 group-hover:text-secondary transition-colors truncate max-w-xs sm:max-w-sm">
              {doc.title}
            </p>
            <p className="text-[11px] text-slate-400 truncate font-mono">{doc.originalFileName}</p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="py-3 px-4 text-slate-600 hidden sm:table-cell">
        <span className="truncate max-w-[140px] block">{doc.category}</span>
      </td>

      {/* Verification Status */}
      <td className="py-3 px-4">
        {doc.verificationStatus === 'Verified' ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-statusSuccess border border-green-200/60">
            <ShieldCheck className="w-3 h-3" /> Verified
          </span>
        ) : doc.verificationStatus === 'Rejected' ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-statusDanger border border-red-200/60">
            <AlertCircle className="w-3 h-3" /> Rejected
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-statusWarning border border-amber-200/60">
            <Clock className="w-3 h-3" /> Pending
          </span>
        )}
      </td>

      {/* Folder */}
      <td className="py-3 px-4 text-slate-500 hidden md:table-cell">
        {doc.folderId?.name ? (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700"
            style={{ borderLeft: `2px solid ${doc.folderId.color || '#2563EB'}` }}
          >
            {doc.folderId.name}
          </span>
        ) : (
          <span className="text-slate-400 text-[11px]">Unfiled</span>
        )}
      </td>

      {/* Date */}
      <td className="py-3 px-4 text-slate-500 hidden lg:table-cell">
        {formatDate(doc.createdAt)}
      </td>

      {/* File Size */}
      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
        {formatBytes(doc.fileSize)}
      </td>

      {/* Action Menu */}
      <td className="py-3 px-3 text-right">
        <div className="relative inline-block text-left">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-30 text-xs">
                {!isTrashView ? (
                  <>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onView(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 text-left"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-400" /> View Document
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onDownload(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 text-left"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400" /> Download
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 text-left"
                    >
                      <Edit className="w-3.5 h-3.5 text-slate-400" /> Rename & Details
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onMove(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 text-left"
                    >
                      <FolderInput className="w-3.5 h-3.5 text-slate-400" /> Move to Folder
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onShare(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-secondary hover:bg-blue-50 text-left font-medium"
                    >
                      <Share2 className="w-3.5 h-3.5 text-secondary" /> Share Link
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-statusDanger hover:bg-red-50 text-left"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-statusDanger" /> Move to Trash
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onRestore(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-secondary hover:bg-blue-50 text-left font-medium"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-secondary" /> Restore
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onPermanentDelete(doc);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-statusDanger hover:bg-red-50 text-left font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-statusDanger" /> Permanent Delete
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

export default DocumentRow;
