import React, { useState, useEffect } from "react";
import { formatBytes, formatDate } from "../../utils/formatters";
import api from "../../services/api";

import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  FileText,
  ShieldCheck,
  Clock,
  AlertCircle,
  Building2,
  Calendar,
} from "lucide-react";

const DocumentViewerModal = ({
  isOpen,
  onClose,
  document,
  shareToken = null,
}) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [downloadLoading, setDownloadLoading] = useState(false);

  const isPdf = document?.mimeType === "application/pdf";
  const isImage = document?.mimeType?.startsWith("image/");

  const tokenParam = shareToken
    ? `?token=${encodeURIComponent(shareToken)}`
    : "";

  // ==========================================
  // AUTHENTICATED DOCUMENT PREVIEW
  // ==========================================

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;

    const loadPreview = async () => {
      if (!isOpen || !document || (!isPdf && !isImage)) {
        setPreviewUrl(null);
        return;
      }

      setPreviewLoading(true);
      setPreviewError("");
      setPreviewUrl(null);

      try {
        const response = await api.get(
          `/documents/${document._id}/view${tokenParam}`,
          {
            responseType: "blob",
          },
        );

        if (cancelled) return;

        const blob = new Blob([response.data], {
          type: document.mimeType,
        });

        objectUrl = URL.createObjectURL(blob);

        setPreviewUrl(objectUrl);
      } catch (error) {
        if (cancelled) return;

        console.error("Document preview error:", error);

        let message = "Unable to load document preview.";

        if (error.response?.data instanceof Blob) {
          try {
            const errorText = await error.response.data.text();
            const errorData = JSON.parse(errorText);
            message = errorData.message || message;
          } catch {
            // Keep the default message.
          }
        } else if (error.response?.data?.message) {
          message = error.response.data.message;
        }

        if (!cancelled) {
          setPreviewError(message);
        }
      } finally {
        if (!cancelled) {
          setPreviewLoading(false);
        }
      }
    };

    loadPreview();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, document?._id, document?.mimeType, isPdf, isImage, tokenParam]);

  // ==========================================
  // AUTHENTICATED DOCUMENT DOWNLOAD
  // ==========================================

  const handleDownload = async () => {
    if (!document || downloadLoading) return;

    setDownloadLoading(true);

    try {
      const response = await api.get(
        `/documents/${document._id}/download${tokenParam}`,
        {
          responseType: "blob",
        },
      );

      const blob = new Blob([response.data], {
        type: document.mimeType,
      });

      const downloadObjectUrl = URL.createObjectURL(blob);

      const link = window.document.createElement("a");

      link.href = downloadObjectUrl;
      link.download = document.originalFileName || document.title;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(downloadObjectUrl);
      }, 1000);
    } catch (error) {
      console.error("Document download error:", error);
      alert(
        error.response?.data?.message ||
          "Unable to download document. Please try again.",
      );
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 20, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 20, 50));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
  };

  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        {/* HEADER BAR */}

        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-secondary-light" />
            </div>

            <div className="min-w-0">
              <h3 className="font-semibold text-sm truncate">
                {document.title}
              </h3>

              <p className="text-[11px] text-slate-300 truncate">
                {document.category} &bull; {formatBytes(document.fileSize)}
              </p>
            </div>
          </div>

          {/* ACTION TOOLBAR */}

          <div className="flex items-center gap-2">
            {/* IMAGE ZOOM CONTROLS */}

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

            {/* DOWNLOAD BUTTON */}

            <button
              onClick={handleDownload}
              disabled={downloadLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary hover:bg-secondary-light text-white text-xs font-medium rounded-lg shadow-sm transition-colors disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />

              <span>{downloadLoading ? "Downloading..." : "Download"}</span>
            </button>

            {/* CLOSE BUTTON */}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MAIN VIEWER AND METADATA */}

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-100">
          {/* DOCUMENT PREVIEW */}

          <div className="flex-1 overflow-auto p-4 flex items-center justify-center relative">
            {previewLoading ? (
              <div className="text-center">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />

                <p className="text-sm text-slate-500">
                  Loading document preview...
                </p>
              </div>
            ) : previewError ? (
              <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-200 max-w-md">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />

                <h4 className="text-sm font-semibold text-slate-800">
                  Preview unavailable
                </h4>

                <p className="text-xs text-red-600 mt-2">{previewError}</p>

                <button
                  onClick={handleDownload}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-xs font-medium rounded-xl hover:bg-primary-light"
                >
                  <Download className="w-4 h-4" />
                  Download File
                </button>
              </div>
            ) : isPdf ? (
              previewUrl ? (
                <iframe
                  src={`${previewUrl}#toolbar=1&navpanes=0`}
                  title={document.title}
                  className="w-full h-full rounded-xl border border-slate-200 shadow-sm bg-white"
                />
              ) : null
            ) : isImage ? (
              previewUrl ? (
                <div className="w-full h-full flex items-center justify-center overflow-auto">
                  <img
                    src={previewUrl}
                    alt={document.title}
                    style={{
                      transform: `scale(${zoomLevel / 100})`,
                      transformOrigin: "center center",
                    }}
                    className="max-h-full max-w-full object-contain rounded-xl shadow-md transition-transform duration-200 ease-out"
                  />
                </div>
              ) : null
            ) : (
              <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md">
                <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />

                <h4 className="text-sm font-semibold text-slate-800">
                  Preview not directly supported
                </h4>

                <p className="text-xs text-slate-500 mt-1">
                  You can safely download this file to inspect it on your local
                  device.
                </p>

                <button
                  onClick={handleDownload}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-xs font-medium rounded-xl hover:bg-primary-light"
                >
                  <Download className="w-4 h-4" />
                  Download File
                </button>
              </div>
            )}
          </div>

          {/* RIGHT METADATA SIDEBAR */}

          <div className="w-full md:w-80 bg-white border-t md:border-t-0 md:border-l border-slate-200 p-5 overflow-y-auto shrink-0 flex flex-col justify-between">
            <div className="space-y-4">
              {/* VERIFICATION STATUS */}

              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Verification Status
                </span>

                {document.verificationStatus === "Verified" ? (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-statusSuccess shrink-0 mt-0.5" />

                    <div>
                      <p className="text-xs font-bold text-green-900">
                        Verified Credential
                      </p>

                      <p className="text-[11px] text-green-700 mt-0.5 leading-snug">
                        {document.verificationRemarks ||
                          "Verified in academic simulation."}
                      </p>
                    </div>
                  </div>
                ) : document.verificationStatus === "Rejected" ? (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-statusDanger shrink-0 mt-0.5" />

                    <div>
                      <p className="text-xs font-bold text-red-900">
                        Verification Rejected
                      </p>

                      <p className="text-[11px] text-red-700 mt-0.5 leading-snug">
                        {document.verificationRemarks ||
                          "Does not match issuing requirements."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
                    <Clock className="w-5 h-5 text-statusWarning shrink-0 mt-0.5" />

                    <div>
                      <p className="text-xs font-bold text-amber-900">
                        Verification Pending
                      </p>

                      <p className="text-[11px] text-amber-700 mt-0.5 leading-snug">
                        Submitted and awaiting administrative review.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* DOCUMENT METADATA */}

              <div className="space-y-3 pt-2 text-xs border-t border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    Category
                  </span>

                  <p className="font-semibold text-slate-800 mt-0.5">
                    {document.category}
                  </p>
                </div>

                {document.issuingAuthority && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">
                      Issuing Authority
                    </span>

                    <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {document.issuingAuthority}
                    </p>
                  </div>
                )}

                {document.issueDate && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">
                      Issued On
                    </span>

                    <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(document.issueDate)}
                    </p>
                  </div>
                )}

                {document.expiryDate && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">
                      Expiry Date
                    </span>

                    <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(document.expiryDate)}
                    </p>
                  </div>
                )}

                <div>
                  <span className="text-[11px] text-slate-400 block">
                    Original Filename
                  </span>

                  <p
                    className="font-mono text-[11px] text-slate-700 mt-0.5 truncate"
                    title={document.originalFileName}
                  >
                    {document.originalFileName}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block">
                    Upload Date
                  </span>

                  <p className="font-medium text-slate-700 mt-0.5">
                    {formatDate(document.createdAt)}
                  </p>
                </div>

                {document.description && (
                  <div>
                    <span className="text-[11px] text-slate-400 block">
                      Description
                    </span>

                    <p className="text-slate-600 mt-0.5 leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
                      {document.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* FOOTER NOTICE */}

            <div className="pt-4 mt-4 border-t border-slate-100 text-[10px] text-slate-400 leading-normal">
              Educational project simulated credential viewer inspired by
              DigiLocker.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewerModal;
