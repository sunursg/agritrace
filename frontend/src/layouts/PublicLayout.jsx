import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Sprout, QrCode, Menu, X, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, getHomeRouteForUser } = useAuth();

  const closeMenu = () => setMobileOpen(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm group-hover:bg-emerald-700 transition">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Agri<span className="text-emerald-600">Trace</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-500 -mt-1">
                Ketertelusuran Pangan Nusantara
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'text-emerald-700' : 'text-slate-600 hover:text-emerald-700 transition'
              }
            >
              Beranda
            </NavLink>
            <NavLink
              to="/telusuri"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 ${
                  isActive ? 'text-emerald-700' : 'text-slate-600 hover:text-emerald-700 transition'
                }`
              }
            >
              <QrCode className="w-4 h-4" />
              Telusuri Produk
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated && user ? (
              <Link
                to={getHomeRouteForUser(user)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                Panel {user.role === 'ADMIN' ? 'Admin' : 'Petani'}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  <LogIn className="w-4 h-4" />
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition"
                >
                  <UserPlus className="w-4 h-4" />
                  Daftar Petani
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
            aria-label="Buka menu navigasi"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 shadow-lg">
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              Beranda
            </NavLink>
            <NavLink
              to="/telusuri"
              onClick={closeMenu}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <QrCode className="w-4 h-4" />
              Telusuri Produk
            </NavLink>

            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <Link
                  to={getHomeRouteForUser(user)}
                  onClick={closeMenu}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Buka Panel {user.role === 'ADMIN' ? 'Admin' : 'Petani'}
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
                  >
                    <LogIn className="w-4 h-4" />
                    Masuk
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 text-sm font-semibold text-white"
                  >
                    <UserPlus className="w-4 h-4" />
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-slate-700">AgriTrace</span>
            <span>— Transparansi Asal-Usul Produk Pertanian Lokal</span>
          </div>
          <p>&copy; {new Date().getFullYear()} AgriTrace Indonesia</p>
        </div>
      </footer>
    </div>
  );
}
