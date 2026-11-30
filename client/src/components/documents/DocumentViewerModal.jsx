import React, { useState } from 'react';
import { formatBytes, formatDate } from '../../utils/formatters';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  ShieldCheck,
  Clock,
  AlertCircle,
  Building2,
  Calendar,
  ExternalLink,
} from 'lucide-react';

const DocumentViewerModal = ({ isOpen, onClose, document, shareToken = null }) => {
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!isOpen || !document) return null;

  const isPdf = document.mimeType === 'application/pdf';
  const isImage = document.mimeType?.startsWith('image/');

  const tokenParam = shareToken ? `?token=${shareToken}` : '';
  const viewUrl = `/api/documents/${document._id}/view${tokenParam}`;
  const downloadUrl = `/api/documents/${document._id}/download${tokenParam}`;

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 20, 200));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 20, 50));
  const handleResetZoom = () => setZoomLevel(100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-secondary-light" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm truncate">{document.title}</h3>
              <p className="text-[11px] text-slate-300 truncate">
                {document.category} &bull; {formatBytes(document.fileSize)}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            {isImage && (
              <div className="hidden sm:flex items-center bg-white/10 rounded-lg p-0.5 mr-2">
                <button
                  onClick={handleZoomOut}
                  title="Zoom Out"
                  className="p-1.5 hover:bg-white/10 rounded text-slate-200 hover:text-white"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleResetZoom}
                  title="Reset Zoom"
                  className="px-2 text-[11px] font-mono text-slate-200"
                >
                  {zoomLevel}%
                </button>
                <button
                  onClick={handleZoomIn}
                  title="Zoom In"
                  className="p-1.5 hover:bg-white/10 rounded text-slate-200 hover:text-white"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Direct Download Button */}
            <a
              href={downloadUrl}
              download={document.originalFileName}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary hover:bg-secondary-light text-white text-xs font-medium rounded-lg shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Viewer Area + Metadata Sidebar */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-100">
          {/* Document Content View */}
          <div className="flex-1 overflow-auto p-4 flex items-center justify-center relative">
            {isPdf ? (
              <iframe
                src={`${viewUrl}#toolbar=1&navpanes=0`}
                title={document.title}
                className="w-full h-full rounded-xl border border-slate-200 shadow-sm bg-white"
              />
            ) : isImage ? (
              <div className="w-full h-full flex items-center justify-center overflow-auto">
                <img
                  src={viewUrl}
                  alt={document.title}
                  style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'center center' }}
                  className="max-h-full max-w-full object-contain rounded-xl shadow-md transition-transform duration-200 ease-out"
                />
              </div>
            ) : (
              <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md">
                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-slate-800">Preview not directly supported</h4>
                <p className="text-xs text-slate-500 mt-1">
                  You can safely download this file to inspect it on your local device.
                </p>
                <a
                  href={downloadUrl}
                  download={document.originalFileName}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-xs font-medium rounded-xl hover:bg-primary-light"
                >
                  <Download className="w-4 h-4" /> Download File
                </a>
              </div>
            )}
          </div>

          {/* Right Information & Verification Sidebar */}
          <div className="w-full md:w-80 bg-white border-t md:border-t-0 md:border-l border-slate-200 p-5 overflow-y-auto shrink-0 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Verification Status Banner */}
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Verification Status
                </span>
                {document.verificationStatus === 'Verified' ? (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-statusSuccess shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-green-900">Verified Credential</p>
                      <p className="text-[11px] text-green-700 mt-0.5 leading-snug">
                        {document.verificationRemarks || 'Verified in academic simulation.'}
                      </p>
                    </div>
                  </div>
                ) : document.verificationStatus === 'Rejected' ? (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-statusDanger shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-red-900">Verification Rejected</p>
                      <p className="text-[11px] text-red-700 mt-0.5 leading-snug">
                        {document.verificationRemarks || 'Does not match issuing requirements.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-statusWarning shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-900">Verification Pending</p>
                      <p className="text-[11px] text-amber-700 mt-0.5 leading-snug">
                        Submitted and awaiting administrative review.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Metadata Attributes */}
              <div className="space-y-3 pt-2 text-xs border-t border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-400 block">Category</span>
                  <p className="font-semibold text-slate-800 mt-0.5">{document.category}</p>
                </div>

                {document.issuingAuthority && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">Issuing Authority</span>
                    <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {document.issuingAuthority}
                    </p>
                  </div>
                )}

                {document.issueDate && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">Issued On</span>
                    <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(document.issueDate)}
                    </p>
                  </div>
                )}

                {document.expiryDate && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">Expiry Date</span>
                    <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(document.expiryDate)}
                    </p>
                  </div>
                )}

                <div>
                  <span className="text-[11px] text-slate-400 block">Original Filename</span>
                  <p className="font-mono text-[11px] text-slate-700 mt-0.5 truncate" title={document.originalFileName}>
                    {document.originalFileName}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">Upload Date</span>
                  <p className="font-medium text-slate-700 mt-0.5">{formatDate(document.createdAt)}</p>
                </div>

                {document.description && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">Description</span>
                    <p className="text-slate-600 mt-0.5 leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
                      {document.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Academic Simulation Notice */}
            <div className="pt-4 mt-4 border-t border-slate-100 text-[10px] text-slate-400 leading-normal">
              Educational project simulated credential viewer inspired by DigiLocker.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewerModal;
