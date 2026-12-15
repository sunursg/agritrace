import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Clock, XCircle, RefreshCw, UserCog, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function FarmerVerificationPage() {
  const { user, refreshUser } = useAuth();
  const [checking, setChecking] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  if (user?.status === 'ACTIVE') {
    return <Navigate to="/petani/dashboard" replace />;
  }

  const isRejected = user?.status === 'REJECTED';

  const handleRecheck = async () => {
    setChecking(true);
    const latest = await refreshUser();
    setChecking(false);
    if (latest?.status === 'ACTIVE') {
      toast.success('Akun Anda telah diverifikasi! Mengalihkan ke Dashboard...');
      navigate('/petani/dashboard', { replace: true });
    } else {
      toast.info(`Status akun saat ini: ${latest?.status || user?.status}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-8 space-y-6">
      <div
        className={`bg-white rounded-2xl border p-6 sm:p-8 shadow-sm space-y-5 ${
          isRejected ? 'border-red-200' : 'border-amber-200'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
              isRejected ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
            }`}
          >
            {isRejected ? <XCircle className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
          </div>
          <div>
            <span
              className={`inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                isRejected ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'
              }`}
            >
              {isRejected ? 'Pendaftaran Ditolak' : 'Menunggu Verifikasi Admin'}
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
              {isRejected
                ? 'Mohon Periksa Data Pendaftaran Anda'
                : 'Akun Sedang Ditinjau Administrator'}
            </h1>
          </div>
        </div>

        {isRejected ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 leading-relaxed">
              Administrator telah meninjau pendaftaran Anda namun belum dapat menyetujuinya karena
              alasan berikut:
            </p>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-900">
              <p className="font-bold flex items-center gap-1.5 mb-1">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                Catatan Penolakan Admin:
              </p>
              <p>{user?.rejectionReason || 'Data identitas belum lengkap.'}</p>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Silakan lengkapi atau perbaiki informasi biodata dan kelompok tani Anda pada halaman{' '}
              <strong>Profil & Password</strong>, kemudian hubungi pengelola untuk peninjauan ulang.
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-600 leading-relaxed">
            Terima kasih telah mendaftar sebagai produsen di <strong>AgriTrace</strong>. Demi
            menjaga kepercayaan konsumen terhadap keaslian produk pertanian, setiap akun Petani
            diverifikasi terlebih dahulu oleh Administrator sebelum dapat mengelola Lahan, Produk,
            Batch, Panen, dan QR Code.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            disabled={checking}
            onClick={handleRecheck}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Memeriksa...' : 'Periksa Ulang Status Verifikasi'}
          </button>
          <Link
            to="/petani/profil"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-bold transition"
          >
            <UserCog className="w-4 h-4" />
            Lihat & Lengkapi Profil
          </Link>
        </div>
      </div>
    </div>
  );
}
