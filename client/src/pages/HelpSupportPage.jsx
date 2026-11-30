import React from 'react';
import {
  HelpCircle,
  Shield,
  FileCheck,
  Share2,
  Trash2,
  FolderOpen,
  Lock,
  ExternalLink,
  Info,
} from 'lucide-react';

const HelpSupportPage = () => {
  const faqs = [
    {
      q: 'What is DocVault and how does it relate to DigiLocker?',
      a: 'DocVault is an educational full-stack MERN document management system inspired by India’s DigiLocker. It provides citizen/student document registration, categorical classification, simulated academic credential verification, and encrypted sharing.',
    },
    {
      q: 'What document file types and sizes are supported?',
      a: 'DocVault supports PDF documents (.pdf) and images (.jpg, .jpeg, .png) up to a maximum file size of 10 MB per file.',
    },
    {
      q: 'Where are the uploaded documents stored?',
      a: 'Files are securely saved on the local backend server file system in dedicated storage, while complete document metadata, indexing, and ownership records are persistently stored in MongoDB.',
    },
    {
      q: 'How does the Document Verification workflow operate?',
      a: 'When a document is uploaded, it defaults to "Pending". Authorized administrators can review the document preview, examine issuing authority credentials, and mark it as "Verified" or "Rejected" with official remarks.',
    },
    {
      q: 'How does Document Sharing work?',
      a: 'Users can share documents with registered user emails or generate random unguessable sharing tokens with customizable expiration (e.g., 24 hours, 7 days, 30 days) and granular view-only or download permissions. Shares can be revoked at any time.',
    },
    {
      q: 'Does deleting a folder delete my documents?',
      a: 'No. Folder deletion safely unlinks documents and moves them back to your root unfiled vault. Deleting a document moves it to the two-tier Trash recycle bin where it can be restored.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Help & Documentation</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          User guides, security details, and academic examination reference for DocVault
        </p>
      </div>

      {/* Important Academic Note */}
      <div className="p-5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-3.5">
        <Info className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-bold text-primary">Academic Examination Statement</p>
          <p className="mt-1">
            DocVault is an independent educational engineering project developed to demonstrate full-stack software architecture,
            Mongoose database modeling, file system security, and modern React interface design.
            It does not claim government authorization or live production integration with the national DigiLocker API.
          </p>
        </div>
      </div>

      {/* Quick Feature Guides */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card">
          <FileCheck className="w-6 h-6 text-secondary mb-2" />
          <h3 className="font-bold text-slate-900 text-xs">Categories & Formats</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-normal">
            Upload Aadhaar, PAN, Marksheets, and Certificates in PDF and high-res image formats.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card">
          <Share2 className="w-6 h-6 text-statusSuccess mb-2" />
          <h3 className="font-bold text-slate-900 text-xs">Access Delegation</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-normal">
            Generate secure tokens with expiring permissions to share credentials with employers or universities.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card">
          <Lock className="w-6 h-6 text-statusWarning mb-2" />
          <h3 className="font-bold text-slate-900 text-xs">Vault Security</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-normal">
            Every document is protected with user ownership verification, path traversal checks, and JWT authentication.
          </p>
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-card space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <HelpCircle className="w-5 h-5 text-secondary" />
          <h2 className="font-bold text-slate-900 text-sm">Frequently Asked Questions</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {faqs.map((faq, i) => (
            <div key={i} className="py-4 text-xs">
              <h4 className="font-bold text-slate-900">{faq.q}</h4>
              <p className="text-slate-600 mt-1.5 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HelpSupportPage;
