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
  Building2,
} from 'lucide-react';

const DocumentCard = ({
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
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between group relative">
      {/* Top row: Status badge + Star + Action menu */}
      <div className="flex items-center justify-between gap-2 mb-3">
        {/* Verification Status */}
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

        <div className="flex items-center gap-1">
          {/* Star toggle */}
          {!isTrashView && (
            <button
              onClick={() => onToggleStar && onToggleStar(doc)}
              className={`p-1 rounded-lg transition-colors ${
                doc.isStarred
                  ? 'text-amber-400 hover:text-amber-500'
                  : 'text-slate-300 hover:text-slate-500'
              }`}
              title={doc.isStarred ? 'Remove from starred' : 'Add to starred'}
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
          )}

          {/* Three-dot menu button */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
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
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-secondary hover:bg-blue-50/50 text-left font-medium"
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
                        <RotateCcw className="w-3.5 h-3.5 text-secondary" /> Restore Document
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onPermanentDelete(doc);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-statusDanger hover:bg-red-50 text-left font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-statusDanger" /> Delete Permanently
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Middle: Document Icon / Thumbnail + Info */}
      <div
        onClick={() => !isTrashView && onView && onView(doc)}
        className="cursor-pointer flex flex-col items-center text-center py-2"
      >
        <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-200 shadow-sm">
          {isPdf ? (
            <FileText className="w-7 h-7 text-red-500" />
          ) : isImage ? (
            <ImageIcon className="w-7 h-7 text-blue-500" />
          ) : (
            <FileText className="w-7 h-7 text-slate-500" />
          )}
        </div>

        <h4 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-secondary transition-colors" title={doc.title}>
          {doc.title}
        </h4>
        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{doc.category}</p>

        {doc.issuingAuthority && (
          <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 line-clamp-1">
            <Building2 className="w-3 h-3 shrink-0" />
            {doc.issuingAuthority}
          </p>
        )}
      </div>

      {/* Bottom Row: Folder pill + Date & Size */}
      <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
        <div>
          {doc.folderId?.name ? (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium bg-slate-100 text-slate-700"
              style={{ borderLeft: `2px solid ${doc.folderId.color || '#2563EB'}` }}
            >
              {doc.folderId.name}
            </span>
          ) : (
            <span>{formatDate(doc.createdAt)}</span>
          )}
        </div>
        <span className="font-mono">{formatBytes(doc.fileSize)}</span>
      </div>
    </div>
  );
};

export default DocumentCard;
