import React, { useEffect, useState } from 'react';
import { User, Lock, Camera, Save, ShieldCheck, Info } from 'lucide-react';
import { profileApi } from '../../api/auth.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import { USER_STATUS_META } from '../../utils/constants';
import { getAssetUrl } from '../../utils/formatters';

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    farmerGroup: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [counts, setCounts] = useState(null);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        const res = await profileApi.getProfile();
        const p = res.data;
        setProfileForm({
          fullName: p.fullName || '',
          phone: p.phone || '',
          address: p.address || '',
          farmerGroup: p.farmerGroup || '',
        });
        setAvatarPreview(p.avatarUrl ? getAssetUrl(p.avatarUrl) : null);
        setCounts(p._count || null);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Gagal memuat profil pengguna.'));
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran foto profil maksimal adalah 2MB.');
      e.target.value = '';
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const fd = new FormData();
      fd.append('fullName', profileForm.fullName);
      fd.append('phone', profileForm.phone);
      fd.append('address', profileForm.address);
      if (user?.role === 'PETANI') {
        fd.append('farmerGroup', profileForm.farmerGroup || '');
      }
      if (avatarFile) {
        fd.append('avatar', avatarFile);
      }

      const res = await profileApi.updateProfile(fd);
      updateUserState(res.data);
      setAvatarFile(null);
      toast.success('Profil berhasil diperbarui.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memperbarui profil.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) {
      toast.error('Password baru minimal harus 8 karakter.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Konfirmasi password baru tidak sesuai.');
      return;
    }

    setSavingPassword(true);
    try {
      await profileApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password berhasil diubah.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal mengganti password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <LoadingSpinner label="Memuat profil Anda..." />;

  const statusMeta = USER_STATUS_META[user?.status] || USER_STATUS_META.ACTIVE;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Pengaturan Profil</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Perbarui informasi identitas, foto profil, dan keamanan password akun Anda.
        </p>
      </div>

      {/* Ringkasan Akun */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt={profileForm.fullName}
                className="w-16 h-16 rounded-2xl object-cover border border-emerald-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 font-extrabold text-xl flex items-center justify-center">
                {profileForm.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {profileForm.fullName}
              </h2>
              <StatusBadge label={statusMeta.label} color={statusMeta.color} />
            </div>
            <p className="text-xs sm:text-sm text-slate-500">{user?.email}</p>
            <p className="text-xs font-semibold text-emerald-700 mt-0.5">
              Peran: {user?.role === 'ADMIN' ? 'Administrator Sistem' : 'Petani / Produsen'}
            </p>
          </div>
        </div>

        {user?.role === 'PETANI' && counts && (
          <div className="flex items-center gap-4 text-center bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-100 w-full sm:w-auto justify-around">
            <div>
              <p className="text-base font-extrabold text-slate-900">{counts.lands}</p>
              <p className="text-[11px] text-slate-500">Lahan</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-slate-900">{counts.batches}</p>
              <p className="text-[11px] text-slate-500">Batch</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-emerald-700">{counts.generatedQrCodes}</p>
              <p className="text-[11px] text-slate-500">QR Terbit</p>
            </div>
          </div>
        )}
      </div>

      {/* Form Biodata */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <User className="w-4 h-4 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Data Identitas Pengguna</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={profileForm.fullName}
              onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Nomor HP / WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              minLength={8}
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        {user?.role === 'PETANI' && (
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Nama Kelompok Tani
            </label>
            <input
              type="text"
              value={profileForm.farmerGroup}
              onChange={(e) => setProfileForm({ ...profileForm, farmerGroup: e.target.value })}
              placeholder="Contoh: Kelompok Tani Harapan Mukti"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            Alamat / Desa <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            required
            minLength={5}
            value={profileForm.address}
            onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
            Ganti Foto Profil <span className="text-slate-400 font-normal">(JPG/PNG/WEBP, maks 2MB)</span>
          </label>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
            <Camera className="w-4 h-4 text-emerald-600" />
            <span>{avatarFile ? avatarFile.name : 'Pilih Foto Baru'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
          </button>
        </div>
      </form>

      {/* Form Ganti Password */}
      <form
        onSubmit={handleSavePassword}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Lock className="w-4 h-4 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">Ganti Password Keamanan</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Password Lama <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Password Baru <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              placeholder="Min. 8 karakter"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
              Konfirmasi Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.confirmPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold shadow-sm transition disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            {savingPassword ? 'Memperbarui...' : 'Perbarui Password'}
          </button>
        </div>
      </form>

      {user?.role === 'PETANI' && (
        <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <p>
            Demi menjaga keutuhan histori ketertelusuran konsumen publik pada QR Code yang telah
            beredar, akun Petani tidak dapat dihapus secara mandiri. Hubungi Administrator apabila
            Anda ingin menonaktifkan akun.
          </p>
        </div>
      )}
    </div>
  );
}
