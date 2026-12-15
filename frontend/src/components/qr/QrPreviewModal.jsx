import React, { useState } from 'react';
import { Download, ExternalLink, Copy, Check, QrCode as QrIcon } from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import { QR_STATUS_META } from '../../utils/constants';
import { farmerApi } from '../../api/farmer.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';

export default function QrPreviewModal({ isOpen, onClose, qrData }) {
  const [downloadingFormat, setDownloadingFormat] = useState(null);
  const [copied, setCopied] = useState(false);
  const toast = useToast();

  if (!qrData) return null;

  const statusMeta = QR_STATUS_META[qrData.status] || QR_STATUS_META.ACTIVE;
  const lotCode = qrData.lotCode || qrData.harvest?.lotCode || '-';
  const batchCode = qrData.batchCode || qrData.harvest?.batch?.batchCode || '-';
  const productName =
    qrData.productName || qrData.harvest?.batch?.product?.name || 'Produk Pertanian';
  const traceUrl = qrData.traceUrl || `${window.location.origin}/trace/${qrData.qrToken}`;

  const handleDownload = async (format) => {
    try {
      setDownloadingFormat(format);
      await farmerApi.downloadQrBlob(qrData.id, format);
      toast.success(`File QR Code format ${format.toUpperCase()} berhasil diunduh.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal mengunduh gambar QR Code.'));
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(traceUrl);
      setCopied(true);
      toast.success('Tautan penelusuran berhasil disalin.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.warning('Silakan salin tautan secara manual.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Label QR Code Ketertelusuran"
      subtitle="Siap diunduh dan dicetak untuk ditempelkan pada kemasan produk."
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="bg-gradient-to-b from-emerald-50/70 to-white border border-emerald-200 rounded-2xl p-5 text-center">
          <div className="flex justify-center mb-3">
            <StatusBadge label={statusMeta.label} color={statusMeta.color} />
          </div>

          {qrData.qrDataUrl ? (
            <img
              src={qrData.qrDataUrl}
              alt={`QR Code ${lotCode}`}
              className="w-52 h-52 mx-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
            />
          ) : (
            <div className="w-52 h-52 mx-auto rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-400">
              <QrIcon className="w-12 h-12" />
            </div>
          )}

          <h4 className="text-base font-bold text-slate-900 mt-3">{productName}</h4>
          <p className="text-xs font-mono text-emerald-800 font-semibold mt-1">
            Lot: {lotCode} • Batch: {batchCode}
          </p>
          <p className="text-[11px] font-mono text-slate-400 mt-1 break-all">
            Token: {qrData.qrToken}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <p className="text-xs font-semibold text-slate-600 mb-1">Tautan Publik Konsumen:</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={traceUrl}
              className="flex-1 text-xs font-mono bg-white border border-slate-200 rounded-lg px-2.5 py-2 text-slate-700"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Disalin' : 'Salin'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={Boolean(downloadingFormat)}
            onClick={() => handleDownload('png')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-xs transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloadingFormat === 'png' ? 'Mengunduh...' : 'Download PNG'}
          </button>
          <button
            type="button"
            disabled={Boolean(downloadingFormat)}
            onClick={() => handleDownload('svg')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold shadow-xs transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloadingFormat === 'svg' ? 'Mengunduh...' : 'Download SVG'}
          </button>
        </div>

        <a
          href={`/trace/${qrData.qrToken}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-emerald-800 text-xs font-semibold transition"
        >
          Lihat Halaman Traceability Konsumen <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </Modal>
  );
}
