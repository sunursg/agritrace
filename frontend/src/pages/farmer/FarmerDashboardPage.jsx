import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPinned,
  Package,
  Layers,
  QrCode,
  ScanLine,
  Plus,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { farmerApi } from '../../api/farmer.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import { BATCH_STATUS_META } from '../../utils/constants';
import { formatDateIndo, formatDateTimeIndo } from '../../utils/formatters';

export default function FarmerDashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await farmerApi.getDashboard();
        setData(res.data);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Gagal memuat dashboard Petani.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Memuat ringkasan kebun & produksi..." />;
  if (!data) return null;

  const { stats, recentBatches, recentScans } = data;

  const cards = [
    {
      title: 'Lahan Aktif',
      value: stats.lands.active,
      sub: `Total ${stats.lands.total} lahan terdaftar`,
      icon: MapPinned,
      color: 'bg-emerald-50 text-emerald-700',
      to: '/petani/lahan',
    },
    {
      title: 'Katalog Produk',
      value: stats.products,
      sub: 'Komoditas siap tanam',
      icon: Package,
      color: 'bg-sky-50 text-sky-700',
      to: '/petani/produk',
    },
    {
      title: 'Batch Produksi',
      value: stats.batches.total,
      sub: `${stats.batches.berjalan} berjalan • ${stats.batches.panen} panen`,
      icon: Layers,
      color: 'bg-amber-50 text-amber-700',
      to: '/petani/batch',
    },
    {
      title: 'QR Aktif & Scan',
      value: stats.qrCodes.active,
      sub: `${stats.totalScans}x dipindai konsumen`,
      icon: QrCode,
      color: 'bg-emerald-100 text-emerald-800',
      to: '/petani/qr-codes',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Halo, {user?.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pantau perkembangan lahan, musim tanam, dan keterlacakan produk pertanian Anda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/petani/lahan/tambah"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-700"
          >
            <Plus className="w-4 h-4 text-emerald-600" />
            Lahan
          </Link>
          <Link
            to="/petani/batch/tambah"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Mulai Batch Tanam
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              to={c.to}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-400 transition group"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 transition" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-4">{c.value}</p>
              <p className="text-sm font-bold text-slate-700">{c.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batch Terbaru */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Musim Tanam (Batch) Terbaru</h2>
            <Link
              to="/petani/batch"
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          {recentBatches.length === 0 ? (
            <EmptyState
              title="Belum ada batch produksi"
              description="Buat batch musim tanam pertama Anda dari lahan dan produk yang aktif."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentBatches.map((b) => {
                const st = BATCH_STATUS_META[b.status] || BATCH_STATUS_META.BERJALAN;
                return (
                  <Link
                    key={b.id}
                    to={`/petani/batch/${b.id}`}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/80 -mx-2 px-2 rounded-xl transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-emerald-800">
                          {b.batchCode}
                        </span>
                        {b.isLocked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                            <Lock className="w-3 h-3" /> Terkunci QR
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                        {b.product?.name} ({b.product?.variety})
                      </p>
                      <p className="text-xs text-slate-500">
                        {b.land?.name} • Tanam: {formatDateIndo(b.plantingDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge label={st.label} color={st.color} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Pemindaian Konsumen Terbaru */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <ScanLine className="w-4 h-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Pemindaian QR Terbaru</h2>
          </div>

          {recentScans.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Belum ada pemindaian konsumen pada QR produk Anda.
            </p>
          ) : (
            <div className="space-y-3">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1"
                >
                  <p className="font-bold text-slate-800">
                    {scan.qrCode?.harvest?.batch?.product?.name}
                  </p>
                  <p className="font-mono text-emerald-700 font-semibold">
                    {scan.qrCode?.harvest?.lotCode}
                  </p>
                  <p className="text-slate-400">{formatDateTimeIndo(scan.scannedAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
