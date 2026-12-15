import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  QrCode,
  Database,
  ScanLine,
  ClipboardList,
  UserCircle,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const menus = [
    { to: '/admin/dashboard', label: 'Dashboard Statistik', icon: LayoutDashboard },
    { to: '/admin/pengguna', label: 'Verifikasi & Pengguna', icon: Users },
    { to: '/admin/qr-codes', label: 'Moderasi QR Code', icon: QrCode },
    { to: '/admin/data-sistem', label: 'Data Lahan & Batch', icon: Database },
    { to: '/admin/scan-logs', label: 'Log Pemindaian Publik', icon: ScanLine },
    { to: '/admin/audit-logs', label: 'Audit Log Admin', icon: ClipboardList },
    { to: '/admin/profil', label: 'Profil Admin', icon: UserCircle },
  ];

  const handleLogout = () => {
    logout();
    toast.info('Anda telah keluar dari Panel Administrator.');
    navigate('/login');
  };

  const renderLinks = (onClick) => (
    <div className="space-y-1">
      {menus.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {item.label}
          </NavLink>
        );
      })}
      <div className="pt-3 mt-3 border-t border-slate-800">
        <Link
          to="/telusuri"
          onClick={onClick}
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          <span>Lihat Halaman Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900 text-slate-100 z-30">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-base font-extrabold text-white">
              Agri<span className="text-emerald-400">Trace</span>
            </p>
            <p className="text-[11px] font-semibold text-emerald-400 -mt-0.5">Panel Administrator</p>
          </div>
        </div>

        <div className="p-4 border-b border-slate-800 bg-slate-950/40">
          <p className="text-sm font-bold text-white truncate">{user?.fullName}</p>
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
        </div>

        <nav className="flex-1 p-3.5 overflow-y-auto">{renderLinks()}</nav>

        <div className="p-3.5 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white text-sm font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar Admin
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-slate-900 text-white h-full flex flex-col z-10 shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="font-extrabold">Admin AgriTrace</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3.5 overflow-y-auto">
              {renderLinks(() => setSidebarOpen(false))}
            </nav>
            <div className="p-3.5 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                Keluar Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-slate-700 text-slate-200"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-sm">Panel Admin AgriTrace</span>
          <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
            ADMIN
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
