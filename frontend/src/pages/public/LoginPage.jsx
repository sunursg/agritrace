import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, Sprout, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';

export default function LoginPage() {
  const location = useLocation();
  const registeredNotice = location.state?.registeredMessage || '';

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const { login, getHomeRouteForUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const quickAccounts = [
    { label: 'Admin', email: 'admin@agritrace.id' },
    { label: 'Petani Aktif', email: 'budi@agritrace.id' },
    { label: 'Petani Pending', email: 'agus.pending@agritrace.id' },
    { label: 'Petani Ditolak', email: 'rina.ditolak@agritrace.id' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedUser = await login(form);
      toast.success(`Selamat datang kembali, ${loggedUser.fullName}!`);
      navigate(getHomeRouteForUser(loggedUser), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal masuk ke akun.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-sm">
            <Sprout className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Masuk ke AgriTrace</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kelola data ketertelusuran pertanian Anda secara aman
          </p>
        </div>

        {registeredNotice && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{registeredNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs sm:text-sm font-bold text-slate-700">Password</label>
              <Link
                to="/lupa-password"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Lupa password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Masukkan password"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            {submitting ? 'Memverifikasi...' : 'Masuk Sekarang'}
          </button>
        </form>

        {/* Pintasan Akun Demo Lokal */}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Isi Cepat Akun Demo (Password: Password123!)
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {quickAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => setForm({ email: acc.email, password: 'Password123!' })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 text-xs font-semibold text-slate-700 text-left transition truncate"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs sm:text-sm text-slate-600">
          Belum memiliki akun Petani?{' '}
          <Link to="/register" className="font-bold text-emerald-700 hover:underline">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
