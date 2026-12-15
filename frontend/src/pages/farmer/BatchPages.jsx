import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, Plus, Search, ArrowLeft, Save, Lock, Calendar, MapPin } from 'lucide-react';
import { farmerApi } from '../../api/farmer.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import { BATCH_STATUS_META } from '../../utils/constants';
import { formatDateIndo, getTodayInputDate } from '../../utils/formatters';

export function BatchListPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const toast = useToast();

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await farmerApi.getBatches({ status: statusFilter, search });
      setBatches(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat daftar batch.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Manajemen Batch (Musim Tanam)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Catat proses produksi kronologis, panen bertahap, hingga penerbitan QR Code per batch.
          </p>
        </div>
        <Link
          to="/petani/batch/tambah"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Buat Batch Baru
        </Link>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchBatches();
          }}
          className="flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode batch (BTC-...), produk, atau lahan..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs sm:text-sm font-semibold hover:bg-slate-900"
          >
            Cari
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-medium text-slate-700"
        >
          <option value="">Semua Status Batch</option>
          <option value="BERJALAN">Sedang Berjalan</option>
          <option value="PANEN">Masa Panen</option>
          <option value="SELESAI">Selesai</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat daftar musim tanam..." />
      ) : batches.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Belum ada batch produksi"
          description="Mulai musim tanam baru dengan memilih produk komoditas dan lahan aktif Anda."
          action={
            <Link
              to="/petani/batch/tambah"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Buat Batch Pertama
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {batches.map((b) => {
            const st = BATCH_STATUS_META[b.status] || BATCH_STATUS_META.BERJALAN;
            const qrCount = (b.harvests || []).filter((h) => Boolean(h.qrCode)).length;
            return (
              <Link
                key={b.id}
                to={`/petani/batch/${b.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-400 transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      {b.batchCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {b.isLocked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                          <Lock className="w-3 h-3" /> Terkunci
                        </span>
                      )}
                      <StatusBadge label={st.label} color={st.color} />
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 pt-1">
                    {b.product?.name}{' '}
                    <span className="text-slate-500 font-semibold">({b.product?.variety})</span>
                  </h3>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{b.land?.name}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Tanggal Tanam: {formatDateIndo(b.plantingDate)}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-3">
                    <span>
                      <strong>{b._count?.processes || 0}</strong> Proses
                    </span>
                    <span>
                      <strong>{b._count?.harvests || 0}</strong> Lot Panen
                    </span>
                    <span className="text-emerald-700 font-bold">{qrCount} QR</span>
                  </div>
                  <span className="font-bold text-emerald-700">Kelola Detail &rarr;</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function BatchCreatePage() {
  const [products, setProducts] = useState([]);
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    productId: '',
    landId: '',
    plantingDate: getTodayInputDate(),
    seedSource: '',
    notes: '',
  });

  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        const [prodRes, landRes] = await Promise.all([
          farmerApi.getProducts(),
          farmerApi.getLands({ status: 'ACTIVE' }),
        ]);
        setProducts(prodRes.data);
        setLands(landRes.data);
        if (prodRes.data[0]) {
          setForm((prev) => ({ ...prev, productId: String(prodRes.data[0].id) }));
        }
        if (landRes.data[0]) {
          setForm((prev) => ({ ...prev, landId: String(landRes.data[0].id) }));
        }
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Gagal memuat data produk dan lahan.'));
      } finally {
        setLoading(false);
      }
    };
    loadOptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await farmerApi.createBatch({
        productId: Number(form.productId),
        landId: Number(form.landId),
        plantingDate: form.plantingDate,
        seedSource: form.seedSource,
        notes: form.notes,
      });
      toast.success(res.message);
      navigate(`/petani/batch/${res.data.id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal membuat batch baru.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Menyiapkan data lahan & produk..." />;

  const missingPrereq = products.length === 0 || lands.length === 0;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          to="/petani/batch"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-700 mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Batch
        </Link>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Buat Batch Musim Tanam Baru
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Kode batch (<code className="font-mono">BTC-YYYYMMDD-XXX</code>) akan dibuat otomatis oleh
          sistem.
        </p>
      </div>

      {missingPrereq ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-3 text-sm text-amber-900">
          <p className="font-bold">Data Prasyarat Belum Lengkap</p>
          <p>
            Untuk memulai batch produksi, Anda wajib memiliki minimal <strong>1 Lahan Aktif</strong>{' '}
            dan <strong>1 Produk Komoditas</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {lands.length === 0 && (
              <Link
                to="/petani/lahan/tambah"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                + Tambah Lahan Aktif
              </Link>
            )}
            {products.length === 0 && (
              <Link
                to="/petani/produk/tambah"
                className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
              >
                + Tambah Produk Komoditas
              </Link>
            )}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4"
        >
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Pilih Produk Komoditas <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — Varietas {p.variety} ({p.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Pilih Lahan Aktif <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={form.landId}
              onChange={(e) => setForm({ ...form, landId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {lands.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} — {l.address}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Tanggal Tanam <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              max={getTodayInputDate()}
              value={form.plantingDate}
              onChange={(e) => setForm({ ...form, plantingDate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Tanggal tanam tidak boleh melebihi hari ini.
            </p>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Sumber Benih / Bibit <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={form.seedSource}
              onChange={(e) => setForm({ ...form, seedSource: e.target.value })}
              placeholder="Contoh: Penangkar Benih Bersertifikat Label Biru"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Catatan Musim Tanam <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Catatan blok tanam atau metode budidaya..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Link
              to="/petani/batch"
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Membuat Batch...' : 'Simpan & Mulai Batch'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
