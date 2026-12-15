import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  MapPinned,
  Layers,
  QrCode,
  ScanLine,
  ArrowRight,
  ClipboardList,
} from 'lucide-react';
import { adminApi } from '../../api/admin.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner } from '../../components/common/UiStates';
import { AUDIT_ACTION_LABELS } from '../../utils/constants';
import { formatDateTimeIndo } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getDashboard();
        setData(res.data);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Gagal memuat dashboard Admin.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Memuat statistik pengawasan sistem..." />;
  if (!data) return null;

  const { stats, recentPendingFarmers, recentScans, recentAudits } = data;

  const statCards = [
    {
      title: 'Menunggu Verifikasi',
      value: stats.farmers.pending,
      sub: `${stats.farmers.rejected} ditolak • ${stats.farmers.inactive} nonaktif`,
      icon: Clock,
      color: 'bg-amber-100 text-amber-800',
      to: '/admin/pengguna?status=PENDING',
    },
    {
      title: 'Petani Aktif',
      value: stats.farmers.active,
      sub: `Total ${stats.farmers.total} akun petani`,
      icon: Users,
      color: 'bg-emerald-100 text-emerald-800',
      to: '/admin/pengguna?status=ACTIVE',
    },
    {
      title: 'Lahan & Batch',
      value: `${stats.totalLands} / ${stats.batches.total}`,
      sub: `${stats.batches.berjalan} berjalan • ${stats.batches.panen} panen`,
      icon: Layers,
      color: 'bg-sky-100 text-sky-800',
      to: '/admin/data-sistem',
    },
    {
      title: 'QR Code Terbit',
      value: stats.qrCodes.active,
      sub: `${stats.qrCodes.inactive} QR dinonaktifkan`,
      icon: QrCode,
      color: 'bg-emerald-50 text-emerald-700',
      to: '/admin/qr-codes',
    },
    {
      title: 'Total Scan Publik',
      value: stats.totalScans,
      sub: 'Jejak telusur konsumen',
      icon: ScanLine,
      color: 'bg-slate-800 text-white',
      to: '/admin/scan-logs',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Dashboard Pengawasan Sistem
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Ringkasan verifikasi produsen, integritas QR Code, dan aktivitas pemindaian publik.
        </p>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              to={c.to}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-emerald-400 transition group"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 transition" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-3">{c.value}</p>
              <p className="text-xs font-bold text-slate-700">{c.title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pendaftaran Petani Pending */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Antrean Verifikasi Petani
            </h2>
            <Link
              to="/admin/pengguna"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Kelola Semua
            </Link>
          </div>

          {recentPendingFarmers.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Tidak ada pendaftaran petani yang menunggu verifikasi saat ini.
            </p>
          ) : (
            <div className="space-y-3">
              {recentPendingFarmers.map((f) => (
                <div
                  key={f.id}
                  className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs space-y-1"
                >
                  <p className="font-bold text-slate-900 text-sm">{f.fullName}</p>
                  <p className="text-slate-600">{f.email} • {f.phone}</p>
                  <p className="text-slate-500">{f.farmerGroup || ' Mandiri'} — {f.address}</p>
                  <div className="pt-1.5">
                    <Link
                      to="/admin/pengguna"
                      className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                    >
                      Tinjau Pendaftaran &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Scan Terbaru */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Pemindaian Publik Terbaru
            </h2>
            <Link
              to="/admin/scan-logs"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Semua Log
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentScans.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 truncate">
                    {s.qrCode?.harvest?.batch?.product?.name}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                    {s.qrCode?.harvest?.lotCode}
                  </span>
                </div>
                <p className="text-slate-500">
                  Petani: {s.qrCode?.harvest?.batch?.farmer?.fullName}
                </p>
                <p className="text-[11px] text-slate-400">
                  {formatDateTimeIndo(s.scannedAt)} • IP {s.ipAddress || '-'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log Terbaru */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-emerald-600" />
              Jejak Audit Terbaru
            </h2>
            <Link
              to="/admin/audit-logs"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Semua Audit
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentAudits.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1"
              >
                <p className="font-bold text-slate-900">
                  {AUDIT_ACTION_LABELS[a.action] || a.action}
                </p>
                {a.reason && <p className="text-slate-600 line-clamp-2">{a.reason}</p>}
                <p className="text-[11px] text-slate-400">
                  Oleh {a.admin?.fullName} • {formatDateTimeIndo(a.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
