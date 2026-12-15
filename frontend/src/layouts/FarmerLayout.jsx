import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Sprout,
  LayoutDashboard,
  MapPinned,
  Package,
  Layers,
  QrCode,
  UserCircle,
  ShieldAlert,
  Lock,
  LogOut,
  Menu,
  X,
  ExternalLink,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import { USER_STATUS_META } from '../utils/constants';
import { getAssetUrl } from '../utils/formatters';

export default function FarmerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const isVerified = user?.status === 'ACTIVE';
  const statusMeta = USER_STATUS_META[user?.status] || USER_STATUS_META.PENDING;

  const operationalMenus = [
    { to: '/petani/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/petani/lahan', label: 'Data Lahan', icon: MapPinned },
    { to: '/petani/produk', label: 'Katalog Produk', icon: Package },
    { to: '/petani/batch', label: 'Batch & Produksi', icon: Layers },
    { to: '/petani/qr-codes', label: 'QR Code Saya', icon: QrCode },
  ];

  const handleLogout = () => {
    logout();
    toast.info('Anda telah keluar dari sesi Petani.');
    navigate('/login');
  };

  const renderNavItems = (onItemClick) => (
    <div className="space-y-1">
      {!isVerified && (
        <NavLink
          to="/petani/status-verifikasi"
          onClick={onItemClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
              isActive
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'text-slate-700 hover:bg-slate-100'
            }`
          }
        >
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          Status Verifikasi
        </NavLink>
      )}

      {operationalMenus.map((item) => {
        const Icon = item.icon;
        if (!isVerified) {
          return (
            <div
              key={item.to}
              title="Menunggu akun diverifikasi Admin"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 bg-slate-50/70 cursor-not-allowed select-none"
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                {item.label}
              </span>
              <Lock className="w-3.5 h-3.5 text-slate-400" />
            </div>
          );
        }

        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {item.label}
          </NavLink>
        );
      })}

      <div className="pt-3 mt-3 border-t border-slate-200 space-y-1">
        <NavLink
          to="/petani/profil"
          onClick={onItemClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
              isActive
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
            }`
          }
        >
          <UserCircle className="w-4 h-4" />
          Profil & Password
        </NavLink>
        <Link
          to="/telusuri"
          onClick={onItemClick}
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
        >
          <span>Halaman Telusuri Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <p className="text-base font-extrabold text-slate-900">
              Agri<span className="text-emerald-600">Trace</span>
            </p>
            <p className="text-[11px] font-semibold text-emerald-700 -mt-0.5">Portal Petani</p>
          </div>
        </div>

        <div className="p-4 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            {user?.avatarUrl ? (
              <img
                src={getAssetUrl(user.avatarUrl)}
                alt={user.fullName}
                className="w-10 h-10 rounded-full object-cover border border-emerald-200"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'P'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-500 truncate">
                {user?.farmerGroup || 'Petani Mandiri'}
              </p>
            </div>
          </div>
          <div className="mt-2.5">
            <StatusBadge label={statusMeta.label} color={statusMeta.color} />
          </div>
        </div>

        <nav className="flex-1 p-3.5 overflow-y-auto">{renderNavItems()}</nav>

        <div className="p-3.5 border-t border-slate-200">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col z-10 shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-slate-900">Portal Petani</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <p className="text-sm font-bold text-slate-900">{user?.fullName}</p>
              <p className="text-xs text-slate-500 mb-2">{user?.email}</p>
              <StatusBadge label={statusMeta.label} color={statusMeta.color} />
            </div>
            <nav className="flex-1 p-3.5 overflow-y-auto">
              {renderNavItems(() => setSidebarOpen(false))}
            </nav>
            <div className="p-3.5 border-t border-slate-200">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-red-50 text-red-600 text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                Keluar Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-15 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-slate-200 text-slate-700"
            aria-label="Menu Petani"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-600" />
            <span className="font-extrabold text-slate-900">AgriTrace Petani</span>
          </div>
          <StatusBadge label={statusMeta.label} color={statusMeta.color} showDot={false} />
        </header>

        {/* Global Verification Banner untuk Petani PENDING / REJECTED */}
        {user?.status === 'PENDING' && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-3">
            <div className="max-w-6xl mx-auto flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Akun Menunggu Verifikasi Administrator</p>
                <p className="text-amber-800 mt-0.5">
                  Fitur pengelolaan Lahan, Produk, Batch, Panen, dan QR Code akan terbuka otomatis
                  setelah pendaftaran Anda disetujui Admin.
                </p>
              </div>
            </div>
          </div>
        )}

        {user?.status === 'REJECTED' && (
          <div className="bg-red-50 border-b border-red-200 px-4 sm:px-6 py-3.5">
            <div className="max-w-6xl mx-auto flex items-start gap-3 text-red-900 text-xs sm:text-sm">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Pendaftaran Akun Ditolak oleh Administrator</p>
                <p className="text-red-800 mt-0.5">
                  <span className="font-semibold">Alasan Penolakan:</span>{' '}
                  {user?.rejectionReason || 'Data pendaftaran belum memenuhi persyaratan verifikasi.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
