import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  SearchX,
  ArrowLeft,
  MapPin,
  Users,
  Sprout,
  Calendar,
  Scale,
  Award,
  Layers,
  FlaskConical,
  Image as ImageIcon,
  ScanLine,
} from 'lucide-react';
import { traceApi } from '../../api/auth.api';
import { LoadingSpinner } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LandMapView from '../../components/maps/LandMapView';
import {
  AREA_UNIT_LABELS,
  BATCH_STATUS_META,
  PROCESS_TYPE_LABELS,
  QUALITY_GRADE_LABELS,
} from '../../utils/constants';
import {
  formatDateIndo,
  formatDateTimeIndo,
  formatNumber,
  getAssetUrl,
} from '../../utils/formatters';

export default function TraceResultPage() {
  const { code } = useParams();
  const [loading, setLoading] = useState(true);
  const [traceData, setTraceData] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchTrace = async () => {
      setLoading(true);
      setErrorState(null);
      setTraceData(null);
      try {
        const res = await traceApi.traceByCode(code);
        if (active) {
          setTraceData(res.data);
        }
      } catch (err) {
        if (!active) return;
        const status = err.response?.status;
        const errBody = err.response?.data;
        setErrorState({
          status: status || 500,
          code: errBody?.code || 'ERROR',
          message:
            errBody?.message ||
            'Tidak dapat memuat data ketertelusuran produk saat ini.',
          details: errBody?.details || null,
        });
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTrace();
    return () => {
      active = false;
    };
  }, [code]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LoadingSpinner label="Memverifikasi keaslian QR Code & memuat riwayat produksi..." />
      </div>
    );
  }

  // Tampilan Error: QR Dinonaktifkan Admin atau Kode Tidak Ditemukan
  if (errorState) {
    const isInactive = errorState.code === 'QR_INACTIVE';
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <div
          className={`bg-white rounded-2xl border p-6 sm:p-8 text-center shadow-sm ${
            isInactive ? 'border-red-300' : 'border-slate-200'
          }`}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
              isInactive ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
            }`}
          >
            {isInactive ? <ShieldAlert className="w-8 h-8" /> : <SearchX className="w-8 h-8" />}
          </div>

          <StatusBadge
            label={isInactive ? 'QR Code Dinonaktifkan' : 'Kode Tidak Ditemukan'}
            color={isInactive ? 'red' : 'amber'}
          />

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-3">
            {isInactive
              ? 'Peringatan: QR Code Produk Tidak Aktif'
              : 'Data Produk Tidak Ditemukan'}
          </h1>

          <p className="text-sm text-slate-600 mt-2 leading-relaxed">{errorState.message}</p>

          {isInactive && errorState.details && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 text-left text-xs sm:text-sm space-y-1.5">
              {errorState.details.productName && (
                <p className="text-red-900">
                  <span className="font-bold">Komoditas:</span> {errorState.details.productName}
                </p>
              )}
              {errorState.details.lotCode && (
                <p className="text-red-900">
                  <span className="font-bold">Kode Lot:</span>{' '}
                  <span className="font-mono">{errorState.details.lotCode}</span>
                </p>
              )}
              {errorState.details.statusReason && (
                <p className="text-red-800">
                  <span className="font-bold">Catatan Moderasi Admin:</span>{' '}
                  {errorState.details.statusReason}
                </p>
              )}
            </div>
          )}

          <div className="mt-6">
            <Link
              to="/telusuri"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Halaman Telusuri
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { verification, product, batch, harvest, land, producer, timeline } = traceData;
  const batchMeta = BATCH_STATUS_META[batch.status] || BATCH_STATUS_META.SELESAI;

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/telusuri"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Telusuri Kode Lain
        </Link>
        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
          <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
          Dipindai {verification.totalScans}x
        </span>
      </div>

      {/* 1. Kartu Keaslian QR & Ringkasan Produk */}
      <section className="bg-white rounded-2xl border border-emerald-200 overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 px-4 sm:px-6 py-3.5 text-white flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-200 shrink-0" />
            <span className="text-xs sm:text-sm font-bold">
              QR Code Asli & Terverifikasi AgriTrace
            </span>
          </div>
          <span className="text-[11px] font-mono bg-emerald-800/70 px-2.5 py-0.5 rounded-full">
            {harvest.lotCode}
          </span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
          {product.photoUrl ? (
            <button
              type="button"
              onClick={() =>
                setPreviewPhoto({
                  url: getAssetUrl(product.photoUrl),
                  title: product.name,
                })
              }
              className="w-full sm:w-44 h-44 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100"
            >
              <img
                src={getAssetUrl(product.photoUrl)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </button>
          ) : (
            <div className="w-full sm:w-44 h-44 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
              <Sprout className="w-12 h-12" />
            </div>
          )}

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                {product.category}
              </span>
              <StatusBadge label={batchMeta.label} color={batchMeta.color} />
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Varietas: <span className="text-slate-900">{product.variety}</span>
            </p>

            {product.description && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <span className="text-slate-500 block">Kode Batch</span>
                <span className="font-mono font-bold text-slate-800">{batch.batchCode}</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <span className="text-slate-500 block">Kode Lot Panen</span>
                <span className="font-mono font-bold text-emerald-700">{harvest.lotCode}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Identitas Produsen Publik & Detail Panen */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
            <Users className="w-4 h-4" />
            <h2>Identitas Produsen</h2>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-xs text-slate-500">Nama Petani</p>
              <p className="font-bold text-slate-900 mt-0.5">{producer.farmerName}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-xs text-slate-500">Kelompok Tani</p>
              <p className="font-bold text-emerald-800 mt-0.5">{producer.farmerGroup}</p>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Demi perlindungan privasi produsen, kontak pribadi dan alamat rumah petani tidak
              ditampilkan ke publik.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
            <Award className="w-4 h-4" />
            <h2>Detail Hasil Panen (Lot)</h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Tanggal Panen
              </span>
              <p className="font-bold text-slate-900 mt-1">{formatDateIndo(harvest.harvestDate)}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Scale className="w-3.5 h-3.5" /> Volume Lot
              </span>
              <p className="font-bold text-slate-900 mt-1">
                {formatNumber(harvest.quantity)} {harvest.unit}
              </p>
            </div>
            <div className="col-span-2 bg-emerald-50/70 rounded-xl p-3 border border-emerald-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-800">Mutu Kualitas</span>
              <span className="text-xs font-extrabold text-emerald-900 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                {QUALITY_GRADE_LABELS[harvest.qualityGrade] || harvest.qualityGrade}
              </span>
            </div>
          </div>
          {harvest.notes && (
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="font-semibold text-slate-700">Catatan Panen:</span> {harvest.notes}
            </p>
          )}
        </section>
      </div>

      {/* 3. Informasi Asal Lahan & Peta Interaktif Leaflet */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm sm:text-base">
            <MapPin className="w-5 h-5" />
            <h2>Asal Lahan Pertanian & Peta Lokasi</h2>
          </div>
          {land.photoUrl && (
            <button
              type="button"
              onClick={() =>
                setPreviewPhoto({
                  url: getAssetUrl(land.photoUrl),
                  title: `Foto Lahan: ${land.name}`,
                })
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Lihat Foto Lahan
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <span className="text-xs text-slate-500 block">Nama Kebun / Lahan</span>
            <span className="font-bold text-slate-900">{land.name}</span>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <span className="text-xs text-slate-500 block">Desa / Kecamatan</span>
            <span className="font-bold text-slate-900">{land.address}</span>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <span className="text-xs text-slate-500 block">Luas & Jenis Tanah</span>
            <span className="font-bold text-slate-900">
              {formatNumber(land.area)} {AREA_UNIT_LABELS[land.areaUnit] || land.areaUnit} •{' '}
              {land.soilType}
            </span>
          </div>
        </div>

        <LandMapView land={land} heightClass="h-64 sm:h-80" />
      </section>

      {/* 4. Informasi Tanam & Timeline Kronologis Proses Produksi */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm sm:text-base">
            <Layers className="w-5 h-5" />
            <h2>Timeline Kronologis Proses Budidaya</h2>
          </div>
          <span className="text-xs text-slate-500">
            Tanggal Tanam: <strong className="text-slate-800">{formatDateIndo(batch.plantingDate)}</strong>
          </span>
        </div>

        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 text-xs sm:text-sm text-slate-700">
          <span className="font-bold text-emerald-900">Sumber Benih / Bibit:</span>{' '}
          {batch.seedSource}
        </div>

        <ol className="relative border-l-2 border-emerald-200 ml-3 space-y-5">
          {timeline.map((item, idx) => (
            <li key={item.id} className="ml-5">
              <span className="absolute -left-[11px] flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold ring-4 ring-white">
                {idx + 1}
              </span>

              <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 sm:p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                    {PROCESS_TYPE_LABELS[item.activityType] || item.activityType}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {formatDateIndo(item.activityDate)}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {item.description}
                </p>

                {(item.inputUsed || item.dosage) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                      <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                      <strong>Input:</strong> {item.inputUsed || '-'}
                      {item.dosage ? ` (${item.dosage})` : ''}
                    </span>
                  </div>
                )}

                {item.photoUrl && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewPhoto({
                          url: getAssetUrl(item.photoUrl),
                          title: `${PROCESS_TYPE_LABELS[item.activityType]} — ${formatDateIndo(
                            item.activityDate
                          )}`,
                        })
                      }
                      className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      <img
                        src={getAssetUrl(item.photoUrl)}
                        alt="Bukti kegiatan"
                        className="w-14 h-10 object-cover rounded-lg border border-slate-300"
                      />
                      <span>Lihat Foto Bukti Kegiatan</span>
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex flex-wrap justify-between gap-2">
          <span>Diterbitkan pada: {formatDateTimeIndo(verification.issuedAt)}</span>
          <span className="font-mono">Token: {verification.qrToken}</span>
        </div>
      </section>

      {/* Lightbox Foto */}
      <Modal
        isOpen={Boolean(previewPhoto)}
        onClose={() => setPreviewPhoto(null)}
        title={previewPhoto?.title || 'Pratinjau Foto'}
        maxWidth="max-w-xl"
      >
        {previewPhoto && (
          <img
            src={previewPhoto.url}
            alt={previewPhoto.title}
            className="w-full max-h-[70vh] object-contain rounded-xl bg-slate-100"
          />
        )}
      </Modal>
    </div>
  );
}
