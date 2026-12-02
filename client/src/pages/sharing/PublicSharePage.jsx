import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";
import { formatBytes, formatDate } from "../../utils/formatters";
import {
  Shield,
  FileText,
  Download,
  AlertTriangle,
  Building2,
  Calendar,
  Loader2,
} from "lucide-react";

const PublicSharePage = () => {
  const { token } = useParams();

  const [shareData, setShareData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    const fetchShare = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get(`/sharing/${encodeURIComponent(token)}`);

        if (res.data.success) {
          setShareData(res.data.share);
        } else {
          setError("Unable to retrieve shared document.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Invalid or expired share link.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchShare();
  }, [token]);

  useEffect(() => {
    if (!shareData?.document?._id) return;

    let cancelled = false;

    const loadPreview = async () => {
      try {
        setPreviewLoading(true);
        setPreviewError(null);

        const response = await api.get(
          `/documents/${shareData.document._id}/view`,
          {
            params: { token },
            responseType: "blob",
          },
        );

        if (!response.data || response.data.size === 0) {
          throw new Error("The document file is empty.");
        }

        const blob = new Blob([response.data], {
          type: shareData.document.mimeType || response.data.type,
        });

        const url = URL.createObjectURL(blob);

        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }

        objectUrlRef.current = url;
        setPreviewUrl(url);
      } catch (err) {
        if (!cancelled) {
          let message = null;

          if (err.response?.data instanceof Blob) {
            try {
              const body = await err.response.data.text();
              const parsed = JSON.parse(body);
              message = parsed.message;
            } catch (_) {
              // Keep the generic preview message if the response is not JSON.
            }
          }

          setPreviewError(
            message ||
            err.response?.data?.message ||
              "Unable to load document preview. The original file may be unavailable.",
          );
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    };

    loadPreview();

    return () => {
      cancelled = true;

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [shareData, token]);

  const handleDownload = async () => {
    if (!shareData || shareData.permission !== "download") return;

    try {
      const response = await api.get(
        `/documents/${shareData.document._id}/download`,
        {
          params: { token },
          responseType: "blob",
        },
      );

      const blob = new Blob([response.data], {
        type: shareData.document.mimeType || "application/octet-stream",
      });

      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      link.href = url;
      link.download = shareData.document.originalFileName || "document";
      window.document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || "Unable to download this document.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-appBg flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-medium">
            Validating Document Token...
          </p>
        </div>
      </div>
    );
  }

  if (error || !shareData) {
    return (
      <div className="min-h-screen bg-appBg flex flex-col justify-center items-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-card border border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-statusDanger flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h2 className="text-lg font-bold text-slate-900">
            Share Link Inaccessible
          </h2>

          <p className="text-xs text-slate-500 mt-2 leading-relaxed">{error}</p>

          <Link
            to="/"
            className="mt-6 inline-block px-5 py-2.5 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-light transition-all"
          >
            Go to DocVault Home
          </Link>
        </div>
      </div>
    );
  }

  const { document, ownerName, permission } = shareData;

  const isPdf = document.mimeType === "application/pdf";
  const isImage = document.mimeType?.startsWith("image/");

  return (
    <div className="min-h-screen bg-appBg flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-sm">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold text-primary text-base">
              DocVault Secure Share
            </span>
          </Link>

          {permission === "download" && (
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-secondary hover:bg-secondary-light text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Download Document
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Document Preview */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-card flex flex-col items-center justify-center min-h-[500px]">
          {previewLoading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-secondary animate-spin" />
              <p className="text-xs text-slate-500">
                Loading secure document preview...
              </p>
            </div>
          ) : previewError ? (
            <div className="text-center p-8">
              <AlertTriangle className="w-12 h-12 text-statusDanger mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-sm">
                Preview unavailable
              </h3>
              <p className="text-xs text-slate-500 mt-2">{previewError}</p>
            </div>
          ) : previewUrl && isPdf ? (
            <iframe
              src={`${previewUrl}#toolbar=0`}
              title={document.title}
              className="w-full h-full min-h-[600px] rounded-xl border border-slate-100"
            />
          ) : previewUrl && isImage ? (
            <img
              src={previewUrl}
              alt={document.title}
              className="max-h-[650px] max-w-full object-contain rounded-xl shadow-sm"
            />
          ) : (
            <div className="text-center p-8">
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-800 text-sm">
                Preview unavailable for this file format
              </h3>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card h-fit space-y-5">
          <div>
            <span className="text-[10px] font-bold text-secondary uppercase tracking-wider block">
              Shared Credential
            </span>
            <h1 className="text-base font-bold text-slate-900 mt-1">
              {document.title}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{document.category}</p>
          </div>

          <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1 text-xs">
            <span className="text-[11px] text-slate-500 block">
              Owner / Issuer
            </span>
            <p className="font-bold text-primary">{ownerName}</p>
            <p className="text-[11px] text-slate-500 mt-1">
              Permission:{" "}
              <span className="font-semibold text-secondary capitalize">
                {permission}
              </span>
            </p>
          </div>

          <div className="space-y-3 text-xs border-t border-slate-100 pt-4">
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
                  Issue Date
                </span>
                <p className="font-medium text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(document.issueDate)}
                </p>
              </div>
            )}

            <div>
              <span className="text-[11px] text-slate-400 block">
                File Size
              </span>
              <p className="font-medium text-slate-800 mt-0.5 font-mono">
                {formatBytes(document.fileSize)}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 leading-normal">
            Encrypted link verified by DocVault Smart Digital Document
            Management System.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicSharePage;
