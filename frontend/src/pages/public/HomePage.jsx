import React from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  ShieldCheck,
  MapPin,
  Sprout,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lock,
} from 'lucide-react';

export default function HomePage() {
  const steps = [
    {
      icon: MapPin,
      title: '1. Pemetaan Lahan',
      desc: 'Petani mendaftarkan koordinat GPS kebun/sawah, luas area, dan karakteristik tanah secara akurat.',
    },
    {
      icon: Sprout,
      title: '2. Catatan Budidaya',
      desc: 'Setiap kegiatan mulai pengolahan lahan, penanaman, pemupukan, hingga perawatan dicatat kronologis.',
    },
    {
      icon: Lock,
      title: '3. Panen & Kunci Data QR',
      desc: 'Saat QR Code lot panen diterbitkan, histori batch dan proses produksi dikunci permanen anti-manipulasi.',
    },
    {
      icon: QrCode,
      title: '4. Pindai oleh Konsumen',
      desc: 'Konsumen memindai QR pada kemasan untuk melihat asal-usul produk secara transparan tanpa perlu login.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-600/50 text-emerald-200 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Sistem Ketertelusuran Pangan Berbasis Web
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Ketahui Asal-Usul Produk Pertanian dari{' '}
              <span className="text-emerald-300">Kebun hingga Meja Makan</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
              AgriTrace menghubungkan petani lokal Indonesia dengan konsumen melalui pencatatan
              budidaya yang transparan, terverifikasi, dan terkunci secara utuh dalam satu pindaian
              QR Code.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                to="/telusuri"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm sm:text-base shadow-lg transition"
              >
                <QrCode className="w-5 h-5" />
                Telusuri Produk Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm sm:text-base transition"
              >
                Gabung sebagai Petani
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-emerald-800/70 max-w-lg text-xs sm:text-sm">
              <div>
                <p className="font-extrabold text-emerald-300 text-lg sm:text-xl">100%</p>
                <p className="text-emerald-100/80">Histori Terkunci</p>
              </div>
              <div>
                <p className="font-extrabold text-emerald-300 text-lg sm:text-xl">GPS</p>
                <p className="text-emerald-100/80">Peta Asal Lahan</p>
              </div>
              <div>
                <p className="font-extrabold text-emerald-300 text-lg sm:text-xl">Publik</p>
                <p className="text-emerald-100/80">Akses Tanpa Login</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Alur Ketertelusuran AgriTrace
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Dirancang untuk menjaga keaslian riwayat produksi sekaligus melindungi privasi data
            pribadi petani.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-300 transition"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-emerald-800 text-xs font-bold uppercase tracking-wider">
              <ClipboardCheck className="w-4 h-4" />
              Coba Penelusuran Cepat
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Punya Kode Lot atau Kemasan Berlabel AgriTrace?
            </h3>
            <p className="text-sm text-slate-600">
              Masukkan kode lot seperti <code className="font-mono font-bold text-emerald-800">LOT-20261120-001</code>{' '}
              untuk melihat simulasi lengkap peta kebun dan timeline produksi.
            </p>
          </div>
          <Link
            to="/telusuri"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shrink-0 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            Buka Halaman Telusuri
          </Link>
        </div>
      </section>
    </div>
  );
}
