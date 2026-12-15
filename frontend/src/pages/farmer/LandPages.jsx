import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPinned,
  Plus,
  Search,
  Edit3,
  Power,
  Trash2,
  ArrowLeft,
  Save,
  Image as ImageIcon,
  Lock,
} from 'lucide-react';
import { farmerApi } from '../../api/farmer.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import LandMapPicker from '../../components/maps/LandMapPicker';
import {
  AREA_UNITS,
  AREA_UNIT_LABELS,
  LAND_STATUS_META,
  SOIL_TYPE_OPTIONS,
} from '../../utils/constants';
import { formatNumber, getAssetUrl } from '../../utils/formatters';

export function LandListPage() {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [confirmState, setConfirmState] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const toast = useToast();

  const fetchLands = async () => {
    try {
      setLoading(true);
      const res = await farmerApi.getLands({ status: statusFilter, search });
      setLands(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat daftar lahan.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLands();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLands();
  };

  const executeConfirm = async () => {
    if (!confirmState) return;
    setActionLoading(true);
    try {
      if (confirmState.type === 'TOGGLE_STATUS') {
        const nextStatus = confirmState.land.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        const res = await farmerApi.updateLandStatus(confirmState.land.id, nextStatus);
        toast.success(res.message);
      } else if (confirmState.type === 'DELETE') {
        const res = await farmerApi.deleteLand(confirmState.land.id);
        toast.success(res.message);
      }
      setConfirmState(null);
      fetchLands();
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setConfirmState(null);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Manajemen Data Lahan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola kebun, sawah, dan titik koordinat GPS asal budidaya Anda.
          </p>
        </div>
        <Link
          to="/petani/lahan/tambah"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Lahan Baru
        </Link>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama lahan, desa, atau jenis tanah..."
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
          <option value="">Semua Status</option>
          <option value="ACTIVE">Lahan Aktif</option>
          <option value="INACTIVE">Lahan Nonaktif</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat data lahan..." />
      ) : lands.length === 0 ? (
        <EmptyState
          icon={MapPinned}
          title="Belum ada lahan terdaftar"
          description="Tambahkan lahan pertama Anda lengkap dengan lokasi pada peta untuk memulai musim tanam."
          action={
            <Link
              to="/petani/lahan/tambah"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Tambah Lahan
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {lands.map((land) => {
            const st = LAND_STATUS_META[land.status] || LAND_STATUS_META.ACTIVE;
            return (
              <div
                key={land.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
              >
                <div className="h-40 bg-slate-100 relative">
                  {land.photoUrl ? (
                    <img
                      src={getAssetUrl(land.photoUrl)}
                      alt={land.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-500">
                      <MapPinned className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <StatusBadge label={st.label} color={st.color} />
                    {land.hasLockedBatch && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-[11px] font-semibold">
                        <Lock className="w-3 h-3" /> Koordinat Terkunci
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-slate-900">{land.name}</h3>
                    <p className="text-xs sm:text-sm text-slate-600">{land.address}</p>
                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-slate-500 block">Luas & Tanah</span>
                        <span className="font-bold text-slate-800">
                          {formatNumber(land.area)}{' '}
                          {AREA_UNIT_LABELS[land.areaUnit] || land.areaUnit} • {land.soilType}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-slate-500 block">Riwayat Batch</span>
                        <span className="font-bold text-slate-800">
                          {land.totalBatches} musim tanam
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 pt-1">
                      GPS: {land.latitude.toFixed(6)}, {land.longitude.toFixed(6)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                    <Link
                      to={`/petani/lahan/${land.id}/edit`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Ubah
                    </Link>

                    <button
                      type="button"
                      onClick={() => setConfirmState({ type: 'TOGGLE_STATUS', land })}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition ${
                        land.status === 'ACTIVE'
                          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      {land.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>

                    {land.canDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmState({ type: 'DELETE', land })}
                        className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    ) : (
                      <span
                        title="Lahan yang sudah memiliki riwayat batch tidak dapat dihapus permanen"
                        className="ml-auto text-[11px] text-slate-400 italic"
                      >
                        Histori terjaga
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={executeConfirm}
        loading={actionLoading}
        variant={confirmState?.type === 'DELETE' ? 'danger' : 'warning'}
        title={
          confirmState?.type === 'DELETE'
            ? 'Hapus Lahan Permanen?'
            : confirmState?.land?.status === 'ACTIVE'
            ? 'Nonaktifkan Lahan?'
            : 'Aktifkan Kembali Lahan?'
        }
        description={
          confirmState?.type === 'DELETE'
            ? `Lahan "${confirmState?.land?.name}" belum pernah digunakan pada batch produksi dan akan dihapus permanen.`
            : confirmState?.land?.status === 'ACTIVE'
            ? `Lahan "${confirmState?.land?.name}" tidak akan muncul pada pilihan batch baru selama berstatus nonaktif.`
            : `Lahan "${confirmState?.land?.name}" akan diaktifkan kembali untuk musim tanam baru.`
        }
        confirmLabel={
          confirmState?.type === 'DELETE'
            ? 'Ya, Hapus Permanen'
            : confirmState?.land?.status === 'ACTIVE'
            ? 'Ya, Nonaktifkan'
            : 'Ya, Aktifkan'
        }
      />
    </div>
  );
}

export function LandFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [coordsLocked, setCoordsLocked] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [form, setForm] = useState({
    name: '',
    address: '',
    latitude: -6.80345,
    longitude: 107.61824,
    area: '',
    areaUnit: 'M2',
    soilType: 'Andosol Vulkanik',
  });

  useEffect(() => {
    if (!isEdit) return;
    const loadLand = async () => {
      try {
        setLoading(true);
        const res = await farmerApi.getLandById(id);
        const l = res.data;
        setForm({
          name: l.name,
          address: l.address,
          latitude: l.latitude,
          longitude: l.longitude,
          area: l.area,
          areaUnit: l.areaUnit,
          soilType: l.soilType,
        });
        setCoordsLocked(Boolean(l.hasLockedBatch));
        if (l.photoUrl) setPhotoPreview(getAssetUrl(l.photoUrl));
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Data lahan tidak ditemukan.'));
        navigate('/petani/lahan');
      } finally {
        setLoading(false);
      }
    };
    loadLand();
  }, [id, isEdit]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto lahan maksimal adalah 2MB.');
      e.target.value = '';
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('address', form.address);
      fd.append('latitude', String(form.latitude));
      fd.append('longitude', String(form.longitude));
      fd.append('area', String(form.area));
      fd.append('areaUnit', form.areaUnit);
      fd.append('soilType', form.soilType);
      if (photoFile) {
        fd.append('photo', photoFile);
      }

      if (isEdit) {
        await farmerApi.updateLand(id, fd);
        toast.success('Data lahan berhasil diperbarui.');
      } else {
        await farmerApi.createLand(fd);
        toast.success('Lahan baru berhasil ditambahkan.');
      }
      navigate('/petani/lahan');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal menyimpan data lahan.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Memuat data lahan..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          to="/petani/lahan"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-700 mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Lahan
        </Link>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {isEdit ? 'Ubah Data Lahan' : 'Tambah Data Lahan Baru'}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5"
      >
        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            Nama Kebun / Lahan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Contoh: Kebun Lereng Tangkuban Blok A"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            Desa / Kecamatan Lokasi Lahan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            minLength={5}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Contoh: Desa Cikole, Kec. Lembang, Kab. Bandung Barat"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Lokasi desa/kecamatan lahan ini akan ditampilkan pada halaman traceability publik.
          </p>
        </div>

        {/* Leaflet Map Picker */}
        <div className="space-y-3">
          <label className="block text-xs sm:text-sm font-bold text-slate-700">
            Titik Koordinat Lahan (Peta Interaktif) <span className="text-red-500">*</span>
          </label>
          <LandMapPicker
            latitude={form.latitude}
            longitude={form.longitude}
            disabled={coordsLocked}
            onChange={(lat, lng) => setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Latitude</label>
              <input
                type="number"
                step="any"
                required
                readOnly={coordsLocked}
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Longitude</label>
              <input
                type="number"
                step="any"
                required
                readOnly={coordsLocked}
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono bg-slate-50"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Luas Lahan <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              placeholder="Contoh: 2500"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Satuan Luas <span className="text-red-500">*</span>
            </label>
            <select
              value={form.areaUnit}
              onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {AREA_UNITS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Jenis Tanah <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              list="soil-options"
              required
              value={form.soilType}
              onChange={(e) => setForm({ ...form, soilType: e.target.value })}
              placeholder="Contoh: Andosol Vulkanik"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <datalist id="soil-options">
              {SOIL_TYPE_OPTIONS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
            Foto Lahan <span className="text-slate-400 font-normal">(Opsional, maks 2MB)</span>
          </label>
          <div className="flex flex-wrap items-center gap-4">
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview lahan"
                className="w-28 h-20 object-cover rounded-xl border border-slate-200"
              />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              <span>{photoFile ? photoFile.name : 'Pilih Foto Lahan'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Link
            to="/petani/lahan"
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Lahan'}
          </button>
        </div>
      </form>
    </div>
  );
}
