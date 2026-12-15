import React, { useEffect, useState } from 'react';
import { QrCode, Search, ShieldOff, ShieldCheck, Eye, ScanLine } from 'lucide-react';
import { adminApi } from '../../api/admin.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import QrPreviewModal from '../../components/qr/QrPreviewModal';
import { QR_STATUS_META } from '../../utils/constants';
import { formatDateIndo, formatDateTimeIndo, formatNumber } from '../../utils/formatters';

export default function AdminQrCodesPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [previewQr, setPreviewQr] = useState(null);
  const [moderateTarget, setModerateTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();

  const fetchQrs = async (targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminApi.getQrCodes({
        status: statusFilter,
        search,
        page: targetPage,
        limit: 12,
      });
      setItems(res.data);
      setMeta(res.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat daftar QR Code.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchQrs(1);
  }, [statusFilter]);

  const handleModerate = async () => {
    if (!moderateTarget) return;
    if (reason.trim().length < 5) {
      toast.error('Catatan/alasan perubahan status wajib diisi minimal 5 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const nextStatus = moderateTarget.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const res = await adminApi.moderateQrStatus(moderateTarget.id, {
        status: nextStatus,
        reason: reason.trim(),
      });
      toast.success(res.message);
      setModerateTarget(null);
      setReason('');
      fetchQrs(page);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Moderasi & Daftar Seluruh QR Code
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Awasi seluruh QR Code yang beredar dan nonaktifkan QR apabila ditemukan ketidaksesuaian.
        </p>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchQrs(1);
          }}
          className="flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode lot, batch, nama komoditas, atau nama petani..."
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
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white font-medium text-slate-700"
        >
          <option value="">Semua Status QR</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Dinonaktifkan</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat daftar QR Code sistem..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={QrCode}
          title="Tidak ada QR Code"
          description="Belum ada QR Code yang sesuai dengan filter pencarian."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-3.5">Produk & Lot</th>
                  <th className="px-4 py-3.5">Petani Produsen</th>
                  <th className="px-4 py-3.5">Status & Scan</th>
                  <th className="px-4 py-3.5">Catatan Moderasi</th>
                  <th className="px-4 py-3.5 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((qr) => {
                  const st = QR_STATUS_META[qr.status] || QR_STATUS_META.ACTIVE;
                  const prod = qr.harvest?.batch?.product;
                  return (
                    <tr key={qr.id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900">
                          {prod?.name} ({prod?.variety})
                        </p>
                        <p className="font-mono text-xs font-bold text-emerald-700 mt-0.5">
                          {qr.harvest?.lotCode} • {qr.harvest?.batch?.batchCode}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Panen: {formatDateIndo(qr.harvest?.harvestDate)} (
                          {formatNumber(qr.harvest?.quantity)} {qr.harvest?.unit})
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-800">{qr.generatedBy?.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {qr.generatedBy?.farmerGroup || 'Mandiri'}
                        </p>
                      </td>

                      <td className="px-4 py-4 space-y-1.5">
                        <StatusBadge label={st.label} color={st.color} />
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
                          {qr.totalScans}x dipindai
                        </p>
                      </td>

                      <td className="px-4 py-4 max-w-xs text-xs text-slate-600">
                        {qr.statusReason ? (
                          <div>
                            <p className="line-clamp-2">{qr.statusReason}</p>
                            {qr.moderatedAt && (
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {formatDateTimeIndo(qr.moderatedAt)}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewQr(qr)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setReason('');
                              setModerateTarget(qr);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white ${
                              qr.status === 'ACTIVE'
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-emerald-600 hover:bg-emerald-700'
                            }`}
                          >
                            {qr.status === 'ACTIVE' ? (
                              <>
                                <ShieldOff className="w-3.5 h-3.5" /> Nonaktifkan
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" /> Aktifkan
                              </>
                            )}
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
              onPageChange={(p) => {
                setPage(p);
                fetchQrs(p);
              }}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(moderateTarget)}
        onClose={() => setModerateTarget(null)}
        onConfirm={handleModerate}
        loading={submitting}
        variant={moderateTarget?.status === 'ACTIVE' ? 'danger' : 'primary'}
        title={
          moderateTarget?.status === 'ACTIVE'
            ? `Nonaktifkan QR Code (${moderateTarget?.harvest?.lotCode})?`
            : `Aktifkan Kembali QR Code (${moderateTarget?.harvest?.lotCode})?`
        }
        description={
          moderateTarget?.status === 'ACTIVE'
            ? 'Konsumen yang memindai QR Code ini akan melihat halaman peringatan bahwa QR Code sedang dinonaktifkan oleh Administrator.'
            : 'QR Code ini akan kembali aktif dan dapat ditelusuri oleh konsumen publik.'
        }
        confirmLabel={
          moderateTarget?.status === 'ACTIVE' ? 'Ya, Nonaktifkan QR' : 'Ya, Aktifkan Kembali'
        }
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Catatan / Alasan Moderasi (Wajib) *
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Tuliskan alasan penonaktifan atau pengaktifan kembali..."
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-emerald-500"
          />
        </div>
      </ConfirmModal>

      <QrPreviewModal
        isOpen={Boolean(previewQr)}
        onClose={() => setPreviewQr(null)}
        qrData={previewQr}
      />
    </div>
  );
}
