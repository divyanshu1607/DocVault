import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatBytes, formatDate } from '../../utils/formatters';
import {
  ShieldAlert,
  Users,
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  HardDrive,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        setLoading(true);
        const [statsRes, actRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/activities'),
        ]);

        if (statsRes.data.success) setStats(statsRes.data.stats);
        if (actRes.data.success) setActivities(actRes.data.data.slice(0, 8));
      } catch (err) {
        toast.error('Failed to load administrator metrics');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-secondary text-xs font-semibold mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Administrative Command Center</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            System metrics, user registry, document verification queue, and activity monitoring
          </p>
        </div>

        <Link
          to="/admin/verification"
          className="px-4 py-2.5 bg-secondary hover:bg-secondary-light text-white text-xs font-semibold rounded-xl shadow-md shadow-secondary/20 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Clock className="w-4 h-4" /> Open Verification Queue
        </Link>
      </div>

      {/* Academic simulation disclaimer */}
      <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-bold text-primary">Academic Simulation Environment</p>
          <p className="mt-0.5">
            This administrative portal simulates an official verifying authority for educational demonstration.
            Documents marked as Verified represent college evaluation simulation only.
          </p>
        </div>
      </div>

      {/* 5 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Users */}
        <Link
          to="/admin/users"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Registered Users</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3">{stats?.totalUsers ?? 0}</p>
        </Link>

        {/* Total Documents */}
        <Link
          to="/admin/verification"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Documents</span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3">{stats?.totalDocuments ?? 0}</p>
        </Link>

        {/* Pending Verifications */}
        <Link
          to="/admin/verification?status=Pending"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-amber-300 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pending Review</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-statusWarning flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-statusWarning mt-3">
            {stats?.pendingVerifications ?? 0}
          </p>
        </Link>

        {/* Verified Documents */}
        <Link
          to="/admin/verification?status=Verified"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-green-300 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Verified</span>
            <div className="w-9 h-9 rounded-xl bg-green-50 text-statusSuccess flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-statusSuccess mt-3">
            {stats?.verifiedDocuments ?? 0}
          </p>
        </Link>

        {/* Rejected Documents */}
        <Link
          to="/admin/verification?status=Rejected"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:border-red-300 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rejected</span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-statusDanger flex items-center justify-center group-hover:scale-110 transition-transform">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-statusDanger mt-3">
            {stats?.rejectedDocuments ?? 0}
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Registered Users */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Recent Registered Users</h3>
              <Link to="/admin/users" className="text-xs text-secondary hover:underline font-semibold">
                View All Users
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {stats?.recentUsers?.map((u) => (
                <div key={u._id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                      {u.fullName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{u.fullName}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {formatDate(u.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Activity Stream */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm">Global System Activity</h3>
            <span className="text-[11px] text-slate-400">Live Audit Stream</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
            {activities.map((act) => (
              <div key={act._id} className="py-2.5 flex items-start gap-2.5 text-xs">
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <FileCheck className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 leading-tight">{act.description}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    User: {act.userId?.fullName || 'User'} &bull; {new Date(act.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
