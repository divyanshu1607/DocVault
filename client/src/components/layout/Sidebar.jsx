import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  LayoutDashboard,
  Files,
  Award,
  UploadCloud,
  FolderOpen,
  Share2,
  Clock,
  Star,
  Trash2,
  UserCheck,
  HelpCircle,
  LogOut,
} from "lucide-react";

const Sidebar = ({ mobileOpen, onCloseMobile }) => {
  const { logout } = useAuth();

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "My Documents", path: "/documents", icon: Files, end: true },
    { name: "My Issued Documents", path: "/documents/issued", icon: Award },
    {
      name: "My Uploaded Documents",
      path: "/documents/uploaded",
      icon: UploadCloud,
    },
    { name: "Folders", path: "/folders", icon: FolderOpen },
    { name: "Shared Documents", path: "/shared-documents", icon: Share2 },
    { name: "Recent Documents", path: "/documents/recent", icon: Clock },
    { name: "Starred Documents", path: "/documents/starred", icon: Star },
    { name: "Trash", path: "/trash", icon: Trash2 },
    { name: "Profile Settings", path: "/profile", icon: UserCheck },
    { name: "Help & Support", path: "/help", icon: HelpCircle },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-16 z-40 h-full lg:h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between py-4 px-3 overflow-y-auto transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Main Navigation */}
          <div>
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Document Vault
            </p>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? "bg-primary text-white shadow-sm shadow-primary/30 font-semibold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-4 border-t border-slate-100">
          {/* Logout */}
          <button
            onClick={() => {
              onCloseMobile();
              logout();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-statusDanger hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout Session</span>
          </button>

          {/* Footer */}
          <div className="mt-3 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] text-slate-500 font-medium">
              Educational Academic Project
            </p>

            <p className="text-[9px] text-slate-400 mt-0.5">
              DigiLocker Inspired &bull; DocVault 1.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
