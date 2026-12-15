import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  UserPlus,
  CheckCircle2,
  XCircle,
  Power,
  KeyRound,
  Copy,
  Check,
} from 'lucide-react';
import { adminApi } from '../../api/admin.api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { USER_STATUS_META } from '../../utils/constants';
import { formatDateTimeIndo } from '../../utils/formatters';

export default function AdminUsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || '';

  const { user: currentAdmin } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Modals
  const [actionModal, setActionModal] = useState(null);
  // types: 'APPROVE' | 'REJECT' | 'TOGGLE_STATUS' | 'RESET_PW'
  const [reasonInput, setReasonInput] = useState('');
  const [customPassword, setCustomPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [resetResultModal, setResetResultModal] = useState(null);
  const [copiedPw, setCopiedPw] = useState(false);

  const [addAdminOpen, setAddAdminOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });

  const fetchUsers = async (targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminApi.getUsers({
        status: statusFilter,
        role: roleFilter,
        search,
        page: targetPage,
        limit: 12,
      });
      setUsers(res.data);
      setMeta(res.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat daftar pengguna.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchUsers(1);
  }, [statusFilter, roleFilter]);

  const openAction = (type, targetUser) => {
    setReasonInput('');
    setCustomPassword('');
    setActionModal({ type, user: targetUser });
  };

  const handleConfirmAction = async () => {
    if (!actionModal) return;
    const { type, user } = actionModal;

    if (type === 'REJECT' && reasonInput.trim().length < 5) {
      toast.error('Alasan penolakan wajib diisi minimal 5 karakter.');
      return;
    }

    if (type === 'TOGGLE_STATUS' && reasonInput.trim().length < 4) {
      toast.error('Alasan perubahan status wajib diisi minimal 4 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (type === 'APPROVE') {
        await adminApi.verifyFarmer(user.id, {
          decision: 'APPROVE',
          reason: reasonInput.trim() || 'Data pendaftaran telah sesuai.',
        });
        toast.success(`Pendaftaran Petani ${user.fullName} berhasil disetujui!`);
      } else if (type === 'REJECT') {
        await adminApi.verifyFarmer(user.id, {
          decision: 'REJECT',
          reason: reasonInput.trim(),
        });
        toast.success(`Pendaftaran Petani ${user.fullName} telah ditolak.`);
      } else if (type === 'TOGGLE_STATUS') {
        const nextStatus = user.status === 'INACTIVE' ? 'ACTIVE' : 'INACTIVE';
        await adminApi.updateUserStatus(user.id, {
          status: nextStatus,
          reason: reasonInput.trim(),
        });
        toast.success(`Status akun ${user.fullName} berhasil diperbarui.`);
      } else if (type === 'RESET_PW') {
        const res = await adminApi.resetUserPassword(user.id, {
          newPassword: customPassword.trim() || undefined,
        });
        setResetResultModal(res.data);
        toast.success(`Password ${user.fullName} berhasil direset.`);
      }

      setActionModal(null);
      fetchUsers(page);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminApi.createAdmin(adminForm);
      toast.success('Akun Administrator baru berhasil ditambahkan.');
      setAddAdminOpen(false);
      setAdminForm({ fullName: '', email: '', phone: '', address: '', password: '' });
      fetchUsers(1);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const statusTabs = [
    { value: '', label: 'Semua' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'ACTIVE', label: 'Aktif' },
    { value: 'REJECTED', label: 'Ditolak' },
    { value: 'INACTIVE', label: 'Nonaktif' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Verifikasi & Manajemen Pengguna
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Setujui atau tolak pendaftaran Petani, kelola status aktif akun, dan reset password.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddAdminOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Admin
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                if (tab.value) setSearchParams({ status: tab.value });
                else setSearchParams({});
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                statusFilter === tab.value
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              fetchUsers(1);
            }}
            className="flex-1 flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, email, kelompok tani, atau desa..."
                className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs sm:text-sm font-semibold"
            >
              Cari
            </button>
          </form>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-medium text-slate-700"
          >
            <option value="">Semua Role</option>
            <option value="PETANI">Petani</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat daftar pengguna..." />
      ) : users.length === 0 ? (
        <EmptyState
          title="Tidak ada pengguna ditemukan"
          description="Sesuaikan filter status atau kata kunci pencarian."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-3.5">Pengguna</th>
                  <th className="px-4 py-3.5">Kontak & Lokasi</th>
                  <th className="px-4 py-3.5">Role & Status</th>
                  <th className="px-4 py-3.5">Data Produksi</th>
                  <th className="px-4 py-3.5 text-right">Aksi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const st = USER_STATUS_META[u.status] || USER_STATUS_META.PENDING;
                  const isSelf = u.id === currentAdmin?.id;

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900">{u.fullName}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                        {u.farmerGroup && (
                          <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                            {u.farmerGroup}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-400 mt-1">
                          Daftar: {formatDateTimeIndo(u.createdAt)}
                        </p>
                      </td>

                      <td className="px-4 py-4 max-w-xs">
                        <p className="text-xs font-semibold text-slate-700">{u.phone}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{u.address}</p>
                        {u.status === 'REJECTED' && u.rejectionReason && (
                          <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 rounded-lg p-2 mt-1.5">
                            <strong>Alasan Tolak:</strong> {u.rejectionReason}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="space-y-1.5">
                          <span className="inline-block text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {u.role}
                          </span>
                          <div>
                            <StatusBadge label={st.label} color={st.color} />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-xs text-slate-600">
                        {u.role === 'PETANI' ? (
                          <div className="space-y-0.5">
                            <p>{u._count?.lands || 0} Lahan</p>
                            <p>{u._count?.batches || 0} Batch</p>
                            <p className="font-semibold text-emerald-700">
                              {u._count?.generatedQrCodes || 0} QR
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {u.role === 'PETANI' &&
                            (u.status === 'PENDING' || u.status === 'REJECTED') && (
                              <button
                                type="button"
                                onClick={() => openAction('APPROVE', u)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Setujui
                              </button>
                            )}

                          {u.role === 'PETANI' && u.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => openAction('REJECT', u)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Tolak
                            </button>
                          )}

                          {!isSelf && (u.status === 'ACTIVE' || u.status === 'INACTIVE') && (
                            <button
                              type="button"
                              onClick={() => openAction('TOGGLE_STATUS', u)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold ${
                                u.status === 'INACTIVE'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              {u.status === 'INACTIVE' ? 'Aktifkan' : 'Nonaktifkan'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => openAction('RESET_PW', u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold"
                            title="Reset password pengguna"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Reset PW
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 pb-4">
            <Pagination
              meta={meta}
              onPageChange={(newPage) => {
                setPage(newPage);
                fetchUsers(newPage);
              }}
            />
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Verifikasi / Status / Reset PW */}
      <ConfirmModal
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        onConfirm={handleConfirmAction}
        loading={submitting}
        variant={
          actionModal?.type === 'APPROVE'
            ? 'primary'
            : actionModal?.type === 'RESET_PW'
            ? 'warning'
            : 'danger'
        }
        title={
          actionModal?.type === 'APPROVE'
            ? `Setujui Pendaftaran ${actionModal?.user?.fullName}?`
            : actionModal?.type === 'REJECT'
            ? `Tolak Pendaftaran ${actionModal?.user?.fullName}?`
            : actionModal?.type === 'RESET_PW'
            ? `Reset Password ${actionModal?.user?.fullName}`
            : actionModal?.user?.status === 'INACTIVE'
            ? `Aktifkan Akun ${actionModal?.user?.fullName}?`
            : `Nonaktifkan Akun ${actionModal?.user?.fullName}?`
        }
        description={
          actionModal?.type === 'APPROVE'
            ? 'Akun Petani ini akan berstatus ACTIVE dan dapat mengelola Lahan, Batch, Panen, serta QR Code.'
            : actionModal?.type === 'REJECT'
            ? 'Masukkan alasan penolakan secara jelas agar Petani mengetahui data yang perlu diperbaiki.'
            : actionModal?.type === 'RESET_PW'
            ? 'Kosongkan kolom di bawah jika ingin sistem membuatkan password sementara otomatis, atau isi password baru minimal 8 karakter.'
            : 'Setiap perubahan status akun dicatat otomatis ke Audit Log.'
        }
        confirmLabel={
          actionModal?.type === 'APPROVE'
            ? 'Ya, Setujui Petani'
            : actionModal?.type === 'REJECT'
            ? 'Tolak Pendaftaran'
            : actionModal?.type === 'RESET_PW'
            ? 'Reset Password Sekarang'
            : 'Simpan Status'
        }
      >
        {(actionModal?.type === 'REJECT' ||
          actionModal?.type === 'TOGGLE_STATUS' ||
          actionModal?.type === 'APPROVE') && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {actionModal?.type === 'REJECT'
                ? 'Alasan Penolakan (Wajib) *'
                : actionModal?.type === 'TOGGLE_STATUS'
                ? 'Alasan Perubahan Status (Wajib) *'
                : 'Catatan Verifikasi (Opsional)'}
            </label>
            <textarea
              rows={3}
              value={reasonInput}
              onChange={(e) => setReasonInput(e.target.value)}
              placeholder="Tuliskan alasan atau catatan verifikasi..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {actionModal?.type === 'RESET_PW' && (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password Baru (Opsional — min. 8 karakter)
            </label>
            <input
              type="text"
              value={customPassword}
              onChange={(e) => setCustomPassword(e.target.value)}
              placeholder="Biarkan kosong untuk generate otomatis"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
            />
          </div>
        )}
      </ConfirmModal>

      {/* Modal Hasil Reset Password Sementara */}
      <Modal
        isOpen={Boolean(resetResultModal)}
        onClose={() => setResetResultModal(null)}
        title="Password Pengguna Berhasil Direset"
        maxWidth="max-w-md"
      >
        {resetResultModal && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600">
              Password baru untuk <strong>{resetResultModal.email}</strong> telah disimpan dan
              dikirimkan melalui notifikasi sistem:
            </p>
            <div className="bg-slate-900 text-emerald-300 rounded-xl p-4 flex items-center justify-between gap-2 font-mono">
              <span className="text-base font-bold">{resetResultModal.temporaryPassword}</span>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(resetResultModal.temporaryPassword);
                  setCopiedPw(true);
                  setTimeout(() => setCopiedPw(false), 2000);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-sans font-semibold"
              >
                {copiedPw ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPw ? 'Disalin' : 'Salin'}
              </button>
            </div>
            {resetResultModal.devFallback && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                Mode Dev Fallback aktif: Detail notifikasi reset password ini juga telah dicetak ke
                console server backend.
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Tambah Admin Baru */}
      <Modal
        isOpen={addAdminOpen}
        onClose={() => setAddAdminOpen(false)}
        title="Tambah Akun Administrator Baru"
      >
        <form onSubmit={handleCreateAdmin} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap *</label>
            <input
              type="text"
              required
              minLength={3}
              value={adminForm.fullName}
              onChange={(e) => setAdminForm({ ...adminForm, fullName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={adminForm.email}
                onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor HP *</label>
              <input
                type="tel"
                required
                minLength={8}
                value={adminForm.phone}
                onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Alamat *</label>
            <input
              type="text"
              required
              minLength={5}
              value={adminForm.address}
              onChange={(e) => setAdminForm({ ...adminForm, address: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password Awal (Min. 8 karakter) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={adminForm.password}
              onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddAdminOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              {submitting ? 'Menyimpan...' : 'Buat Akun Admin'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
