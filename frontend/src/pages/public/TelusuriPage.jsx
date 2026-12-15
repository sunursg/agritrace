import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Search, Smartphone, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';
import Modal from '../../components/common/Modal';

export default function TelusuriPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const navigate = useNavigate();

  const demoCodes = [
    {
      label: 'Kopi Arabika Java Preanger (Aktif)',
      code: 'LOT-20261120-001',
      badge: 'Terverifikasi',
    },
    {
      label: 'Tomat Beef Organik (Aktif)',
      code: 'LOT-20261201-001',
      badge: 'Terverifikasi',
    },
    {
      label: 'Beras Merah Merapi (Contoh QR Diblokir)',
      code: 'LOT-20261125-001',
      badge: 'Dinonaktifkan',
    },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Silakan masukkan Kode Lot Panen atau Token QR terlebih dahulu.');
      return;
    }
    setError('');
    navigate(`/trace/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center space-y-3 mb-8">
        <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
          <QrCode className="w-7 h-7" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Telusuri Asal-Usul Produk
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
          Masukkan <strong>Kode Lot Panen</strong> atau <strong>Token QR</strong> yang tertera pada
          label kemasan produk pertanian untuk memeriksa keaslian dan riwayat budidayanya.
        </p>
      </div>

      {/* Form Pencarian */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="trace-code-input"
              className="block text-sm font-bold text-slate-800 mb-2"
            >
              Kode Lot atau Token QR Code
            </label>
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="trace-code-input"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Contoh: LOT-20261120-001 atau UUID Token QR..."
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm sm:text-base font-mono text-slate-800"
              />
            </div>
            {error && <p className="text-xs font-medium text-red-600 mt-2">{error}</p>}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
            >
              <Search className="w-4 h-4" />
              Cek Ketertelusuran Produk
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
            >
              <HelpCircle className="w-4 h-4 text-emerald-600" />
              Cara Scan QR
            </button>
          </div>
        </form>

        {/* Contoh Kode Cepat untuk Pengujian */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Contoh Kode Siap Uji (Klik untuk Telusuri)
          </div>
          <div className="grid grid-cols-1 gap-2">
            {demoCodes.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => navigate(`/trace/${item.code}`)}
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left transition group"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                    {item.label}
                  </p>
                  <p className="text-xs font-mono text-emerald-700 font-bold mt-0.5">{item.code}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 group-hover:translate-x-0.5 transition">
                  Buka <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Panduan Scan */}
      <Modal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Panduan Memindai QR Code Kemasan"
        subtitle="Tidak memerlukan aplikasi khusus"
      >
        <div className="space-y-4 text-sm text-slate-600">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0">
              1
            </div>
            <p>
              Buka aplikasi <strong>Kamera bawaan</strong> atau pemindai QR di ponsel pintar Anda
              (Android / iOS), lalu arahkan ke stiker QR Code AgriTrace pada kemasan.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0">
              2
            </div>
            <p>
              Ketuk tautan notifikasi yang muncul di layar ponsel. Anda akan langsung diarahkan ke
              halaman <strong>Hasil Traceability</strong> produk tersebut.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0">
              3
            </div>
            <p>
              Apabila stiker QR tergores, Anda tetap dapat mengetikkan <strong>Kode Lot</strong>{' '}
              (misal <code className="font-mono text-slate-800">LOT-YYYYMMDD-XXX</code>) pada kolom
              pencarian di halaman ini.
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-emerald-900">
            <Smartphone className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Halaman hasil dirancang ringan dan nyaman dibaca pada layar ponsel kecil.</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
