import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  FileCheck,
  Lock,
  Share2,
  FolderTree,
  ArrowRight,
  CheckCircle,
  Eye,
  Award,
  Sparkles,
} from 'lucide-react';

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-appBg flex flex-col text-slate-800">
      {/* Top Navigation */}
      <header className="border-b border-slate-200/80 bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md shadow-primary/20">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-primary">
              Doc<span className="text-secondary">Vault</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
            <a href="#security" className="hover:text-primary transition-colors">Security</a>
            <a href="#disclaimer" className="hover:text-primary transition-colors">Academic Scope</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-light rounded-xl shadow-md shadow-primary/20 transition-all flex items-center gap-1.5"
              >
                Go to Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-primary hover:bg-slate-50 rounded-xl transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary-light rounded-xl shadow-md shadow-primary/20 transition-all"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-secondary text-xs font-semibold mb-6 animate-in fade-in">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DigiLocker Inspired &bull; Smart Digital Document Vault</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary tracking-tight max-w-4xl mx-auto leading-tight">
          Your Digital Documents, <br className="hidden sm:inline" />
          <span className="text-secondary">All in One Secure Place.</span>
        </h1>

        <p className="mt-6 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          DocVault is a secure, cloud-ready digital locker where students and citizens can store,
          organize, view, verify, and share personal identification documents, marksheets, and certificates.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-semibold text-white bg-secondary hover:bg-secondary-light rounded-xl shadow-lg shadow-secondary/25 transition-all flex items-center justify-center gap-2"
          >
            Create Your Free Vault <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-sm transition-all"
          >
            Access Demo Accounts
          </Link>
        </div>

        {/* Feature Highlights Banner */}
        <div className="mt-14 pt-10 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
          <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Shield className="w-5 h-5 text-secondary mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Encrypted Storage</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Isolated server storage with role authorizations</p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Award className="w-5 h-5 text-statusSuccess mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Academic Verification</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Admin simulation workflow for authentic credentials</p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Share2 className="w-5 h-5 text-secondary mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Secure Sharing</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Token-based expiration and revoke controls</p>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Eye className="w-5 h-5 text-primary mb-2" />
            <h4 className="text-xs font-bold text-slate-900">Built-in PDF Viewer</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">Multi-page zoom and stream protection</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">Everything you need to manage documents</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Designed with the structure and reliability of national identity platforms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-appBg border border-slate-200/60 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-secondary flex items-center justify-center mb-4">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Categorized Records</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Pre-defined DigiLocker categories including Aadhaar, PAN Card, Driving Licence, Marksheets,
                and Degree Certificates for easy classification.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-appBg border border-slate-200/60 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-green-100 text-statusSuccess flex items-center justify-center mb-4">
                <FolderTree className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Folder Organization</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Color-coded folder management allows users to group personal, academic, and financial papers
                without risking accidental document loss upon folder removal.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-appBg border border-slate-200/60 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-statusDanger flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Two-Tier Trash Recovery</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Deleted files are sent to a soft-delete recycle bin where they can be restored at any time,
                protecting users from accidental data loss.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-primary">How DocVault Works</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            A simple 4-step workflow modeled after contemporary document portals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Register Account', desc: 'Sign up securely with validated credentials and password hashing.' },
            { step: '02', title: 'Upload & Classify', desc: 'Drag and drop PDFs or images with issuing dates and authority details.' },
            { step: '03', title: 'Verification Review', desc: 'Simulated administrative review evaluates credentials for authenticity.' },
            { step: '04', title: 'Share & Download', desc: 'Create temporary share links or direct email shares with strict permissions.' },
          ].map((item) => (
            <div key={item.step} className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm relative">
              <span className="text-3xl font-extrabold text-blue-100 absolute top-4 right-4">{item.step}</span>
              <h4 className="text-xs font-bold text-slate-900 mt-4">{item.title}</h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Academic Disclaimer Section */}
      <section id="disclaimer" className="py-8 bg-blue-50/60 border-t border-blue-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-xs text-slate-600 font-medium">
            <strong className="text-primary font-bold">Important Educational Notice:</strong> DocVault is an
            independent college project inspired by the user experience of India's DigiLocker platform. It is built
            for academic and evaluation purposes and does not claim official government affiliation or actual DigiLocker
            system integration.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 bg-slate-900 text-white text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-secondary" />
            <span className="font-bold">DocVault &bull; Smart Digital Document Management System</span>
          </div>
          <p className="text-slate-400 text-[11px]">
            MERN Stack College Project &bull; Full End-to-End Implementation
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
