import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Search, Download, ScanLine, ExternalLink } from 'lucide-react';
import { farmerApi } from '../../api/farmer.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import QrPreviewModal from '../../components/qr/QrPreviewModal';
import { QR_STATUS_META } from '../../utils/constants';
import { formatDateIndo, formatNumber } from '../../utils/formatters';

export default function FarmerQrListPage() {
  const [qrList, setQrList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedQr, setSelectedQr] = useState(null);

  const toast = useToast();

  const fetchQrs = async () => {
    try {
      setLoading(true);
      const res = await farmerApi.getQrCodes({ status: statusFilter, search });
      setQrList(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat daftar QR Code.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQrs();
  }, [statusFilter]);

  const handleQuickDownload = async (qrId, format) => {
    try {
      await farmerApi.downloadQrBlob(qrId, format);
      toast.success(`QR Code format ${format.toUpperCase()} berhasil diunduh.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Galeri QR Code Produk Saya
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Unduh label QR Code beresolusi tinggi dalam format PNG atau SVG untuk dicetak pada
          kemasan produk.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchQrs();
          }}
          className="flex-1 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode lot (LOT-...), batch, atau produk..."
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
          <option value="">Semua Status QR</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Dinonaktifkan Admin</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat daftar QR Code..." />
      ) : qrList.length === 0 ? (
        <EmptyState
          icon={QrCode}
          title="Belum ada QR Code yang diterbitkan"
          description="Buka halaman detail Batch yang sudah memiliki catatan panen untuk menerbitkan QR Code kemasan."
          action={
            <Link
              to="/petani/batch"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              Ke Daftar Batch
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {qrList.map((qr) => {
            const st = QR_STATUS_META[qr.status] || QR_STATUS_META.ACTIVE;
            const product = qr.harvest?.batch?.product;
            return (
              <div
                key={qr.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={st.label} color={st.color} />
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
                      {qr.totalScans}x scan
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedQr(qr)}
                    className="w-full py-3 bg-slate-50 rounded-xl border border-slate-100 flex justify-center hover:border-emerald-300 transition"
                  >
                    <img
                      src={qr.qrDataUrl}
                      alt={qr.harvest?.lotCode}
                      className="w-36 h-36 rounded-lg bg-white p-1.5 border border-slate-200"
                    />
                  </button>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {product?.name} ({product?.variety})
                    </h3>
                    <p className="text-xs font-mono font-bold text-emerald-700 mt-0.5">
                      {qr.harvest?.lotCode}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Panen: {formatDateIndo(qr.harvest?.harvestDate)} •{' '}
                      {formatNumber(qr.harvest?.quantity)} {qr.harvest?.unit}
                    </p>
                  </div>

                  {qr.status === 'INACTIVE' && qr.statusReason && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-800">
                      <strong>Alasan Nonaktif:</strong> {qr.statusReason}
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickDownload(qr.id, 'png')}
                      className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                    >
                      <Download className="w-3.5 h-3.5" /> PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickDownload(qr.id, 'svg')}
                      className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition"
                    >
                      <Download className="w-3.5 h-3.5" /> SVG
                    </button>
                  </div>
                  <Link
                    to={`/trace/${qr.qrToken}`}
                    target="_blank"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    Uji Halaman Publik <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <QrPreviewModal
        isOpen={Boolean(selectedQr)}
        onClose={() => setSelectedQr(null)}
        qrData={selectedQr}
      />
    </div>
  );
}
