import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Package,
  Plus,
  Search,
  Edit3,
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
import ConfirmModal from '../../components/common/ConfirmModal';
import { CATEGORY_OPTIONS, PRODUCT_UNIT_OPTIONS } from '../../utils/constants';
import { getAssetUrl } from '../../utils/formatters';

export function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const toast = useToast();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await farmerApi.getProducts({ search });
      setProducts(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat daftar produk.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await farmerApi.deleteProduct(deleteTarget.id);
      toast.success(res.message);
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Katalog Produk & Komoditas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar komoditas pertanian yang dapat dipilih saat membuat batch musim tanam.
          </p>
        </div>
        <Link
          to="/petani/produk/tambah"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchProducts();
        }}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama komoditas, varietas, atau kategori..."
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

      {loading ? (
        <LoadingSpinner label="Memuat katalog komoditas..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Belum ada produk komoditas"
          description="Tambahkan komoditas yang Anda budidayakan seperti sayuran, kopi, beras, atau buah."
          action={
            <Link
              to="/petani/produk/tambah"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Tambah Produk
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
            >
              <div className="h-36 bg-slate-100 relative">
                {prod.photoUrl ? (
                  <img
                    src={getAssetUrl(prod.photoUrl)}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-500">
                    <Package className="w-10 h-10" />
                  </div>
                )}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-emerald-800 text-xs font-bold shadow-sm">
                  {prod.category}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{prod.name}</h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Varietas: <span className="text-slate-800">{prod.variety}</span> • Satuan:{' '}
                    <span className="text-slate-800">{prod.unit}</span>
                  </p>
                  {prod.description && (
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">{prod.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-3 text-[11px] text-slate-500">
                    <span>Dipakai di {prod.totalBatches} batch</span>
                    {prod.hasLockedBatch && (
                      <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                        <Lock className="w-3 h-3" /> Terikat QR
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <Link
                    to={`/petani/produk/${prod.id}/edit`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Ubah
                  </Link>

                  {prod.canDelete ? (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(prod)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">Sudah ber-batch</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Produk Komoditas?"
        description={`Produk "${deleteTarget?.name}" akan dihapus permanen dari katalog Anda.`}
        confirmLabel="Ya, Hapus Produk"
      />
    </div>
  );
}

export function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [identityLocked, setIdentityLocked] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Sayuran Buah',
    variety: '',
    unit: 'kg',
    description: '',
  });

  useEffect(() => {
    if (!isEdit) return;
    const loadProduct = async () => {
      try {
        setLoading(true);
        const res = await farmerApi.getProductById(id);
        const p = res.data;
        setForm({
          name: p.name,
          category: p.category,
          variety: p.variety,
          unit: p.unit,
          description: p.description || '',
        });
        setIdentityLocked(Boolean(p.hasLockedBatch));
        if (p.photoUrl) setPhotoPreview(getAssetUrl(p.photoUrl));
      } catch (err) {
        toast.error(extractErrorMessage(err));
        navigate('/petani/produk');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, isEdit]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto produk maksimal adalah 2MB.');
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
      fd.append('category', form.category);
      fd.append('variety', form.variety);
      fd.append('unit', form.unit);
      fd.append('description', form.description || '');
      if (photoFile) {
        fd.append('photo', photoFile);
      }

      if (isEdit) {
        await farmerApi.updateProduct(id, fd);
        toast.success('Data produk berhasil diperbarui.');
      } else {
        await farmerApi.createProduct(fd);
        toast.success('Produk komoditas berhasil ditambahkan.');
      }
      navigate('/petani/produk');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Memuat detail produk..." />;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          to="/petani/produk"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-700 mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Katalog Produk
        </Link>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {isEdit ? 'Ubah Data Produk' : 'Tambah Produk Komoditas'}
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4"
      >
        {identityLocked && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Nama, kategori, dan varietas terkunci karena produk ini telah memiliki QR Code aktif.
              Anda tetap dapat mengubah deskripsi dan foto produk.
            </span>
          </div>
        )}

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            Nama Komoditas <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            readOnly={identityLocked}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Contoh: Kopi Arabika Java Preanger"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Kategori <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              list="category-list"
              required
              readOnly={identityLocked}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <datalist id="category-list">
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Varietas <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              readOnly={identityLocked}
              value={form.variety}
              onChange={(e) => setForm({ ...form, variety: e.target.value })}
              placeholder="Contoh: Sigararutang"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Satuan Default <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              list="unit-list"
              required
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="kg / ikat / pack"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <datalist id="unit-list">
              {PRODUCT_UNIT_OPTIONS.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            Deskripsi Produk <span className="text-slate-400 font-normal">(Opsional)</span>
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Jelaskan keunggulan budidaya atau karakteristik komoditas..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
            Foto Produk <span className="text-slate-400 font-normal">(Opsional, maks 2MB)</span>
          </label>
          <div className="flex flex-wrap items-center gap-4">
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview produk"
                className="w-24 h-24 object-cover rounded-xl border border-slate-200"
              />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              <span>{photoFile ? photoFile.name : 'Pilih Foto Produk'}</span>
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
            to="/petani/produk"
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
            {saving ? 'Menyimpan...' : 'Simpan Produk'}
          </button>
        </div>
      </form>
    </div>
  );
}
