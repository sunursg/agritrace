import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  QrCode,
  Calendar,
  MapPin,
  FlaskConical,
  Image as ImageIcon,
  Award,
  AlertCircle,
} from 'lucide-react';
import { farmerApi } from '../../api/farmer.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import QrPreviewModal from '../../components/qr/QrPreviewModal';
import {
  AREA_UNIT_LABELS,
  BATCH_STATUS_META,
  PROCESS_TYPES,
  PROCESS_TYPE_LABELS,
  QR_STATUS_META,
  QUALITY_GRADES,
  QUALITY_GRADE_LABELS,
} from '../../utils/constants';
import {
  formatDateIndo,
  formatNumber,
  getAssetUrl,
  getTodayInputDate,
} from '../../utils/formatters';

export default function BatchDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modals
  const [editBatchOpen, setEditBatchOpen] = useState(false);
  const [batchForm, setBatchForm] = useState({
    productId: '',
    landId: '',
    plantingDate: '',
    seedSource: '',
    notes: '',
  });
  const [productsList, setProductsList] = useState([]);
  const [landsList, setLandsList] = useState([]);

  const [processModal, setProcessModal] = useState(null); // { mode: 'create' | 'edit', item? }
  const [processForm, setProcessForm] = useState({
    activityType: 'PENGOLAHAN_LAHAN',
    activityDate: getTodayInputDate(),
    description: '',
    inputUsed: '',
    dosage: '',
  });
  const [processPhoto, setProcessPhoto] = useState(null);

  const [harvestModal, setHarvestModal] = useState(null); // { mode: 'create' | 'edit', item? }
  const [harvestForm, setHarvestForm] = useState({
    harvestDate: getTodayInputDate(),
    quantity: '',
    unit: 'kg',
    qualityGrade: 'GRADE_A',
    notes: '',
  });

  const [confirmDialog, setConfirmDialog] = useState(null);
  const [qrPreview, setQrPreview] = useState(null);
  const [photoLightbox, setPhotoLightbox] = useState(null);

  const loadBatch = async () => {
    try {
      setLoading(true);
      const res = await farmerApi.getBatchById(id);
      setBatch(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Data batch tidak ditemukan.'));
      navigate('/petani/batch');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatch();
  }, [id]);

  // Buka Edit Batch
  const handleOpenEditBatch = async () => {
    try {
      const [pRes, lRes] = await Promise.all([
        farmerApi.getProducts(),
        farmerApi.getLands({ status: 'ACTIVE' }),
      ]);
      setProductsList(pRes.data);
      // Pastikan lahan saat ini tetap ada di dropdown walaupun sudah dinonaktifkan
      const activeLands = lRes.data;
      if (batch.land && !activeLands.some((x) => x.id === batch.land.id)) {
        activeLands.push(batch.land);
      }
      setLandsList(activeLands);
      setBatchForm({
        productId: String(batch.productId),
        landId: String(batch.landId),
        plantingDate: batch.plantingDate,
        seedSource: batch.seedSource,
        notes: batch.notes || '',
      });
      setEditBatchOpen(true);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleSaveBatch = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await farmerApi.updateBatch(batch.id, {
        productId: Number(batchForm.productId),
        landId: Number(batchForm.landId),
        plantingDate: batchForm.plantingDate,
        seedSource: batchForm.seedSource,
        notes: batchForm.notes,
      });
      toast.success('Data induk batch berhasil diperbarui.');
      setEditBatchOpen(false);
      loadBatch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Proses Produksi
  const openCreateProcess = () => {
    setProcessForm({
      activityType: 'PEMUPUKAN',
      activityDate: getTodayInputDate(),
      description: '',
      inputUsed: '',
      dosage: '',
    });
    setProcessPhoto(null);
    setProcessModal({ mode: 'create' });
  };

  const openEditProcess = (item) => {
    setProcessForm({
      activityType: item.activityType,
      activityDate: item.activityDate,
      description: item.description,
      inputUsed: item.inputUsed || '',
      dosage: item.dosage || '',
    });
    setProcessPhoto(null);
    setProcessModal({ mode: 'edit', item });
  };

  const handleSaveProcess = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('activityType', processForm.activityType);
      fd.append('activityDate', processForm.activityDate);
      fd.append('description', processForm.description);
      fd.append('inputUsed', processForm.inputUsed || '');
      fd.append('dosage', processForm.dosage || '');
      if (processPhoto) {
        fd.append('photo', processPhoto);
      }

      if (processModal.mode === 'create') {
        await farmerApi.createProcess(batch.id, fd);
        toast.success('Catatan kegiatan proses produksi berhasil ditambahkan.');
      } else {
        await farmerApi.updateProcess(processModal.item.id, fd);
        toast.success('Catatan proses produksi berhasil diperbarui.');
      }
      setProcessModal(null);
      loadBatch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Panen (Lot)
  const openCreateHarvest = () => {
    setHarvestForm({
      harvestDate: getTodayInputDate(),
      quantity: '',
      unit: batch?.product?.unit || 'kg',
      qualityGrade: 'GRADE_A',
      notes: '',
    });
    setHarvestModal({ mode: 'create' });
  };

  const openEditHarvest = (item) => {
    setHarvestForm({
      harvestDate: item.harvestDate,
      quantity: item.quantity,
      unit: item.unit,
      qualityGrade: item.qualityGrade,
      notes: item.notes || '',
    });
    setHarvestModal({ mode: 'edit', item });
  };

  const handleSaveHarvest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        harvestDate: harvestForm.harvestDate,
        quantity: Number(harvestForm.quantity),
        unit: harvestForm.unit,
        qualityGrade: harvestForm.qualityGrade,
        notes: harvestForm.notes,
      };

      if (harvestModal.mode === 'create') {
        const res = await farmerApi.createHarvest(batch.id, payload);
        toast.success(res.message);
      } else {
        await farmerApi.updateHarvest(harvestModal.item.id, payload);
        toast.success('Data lot panen berhasil diperbarui.');
      }
      setHarvestModal(null);
      loadBatch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Eksekusi Konfirmasi Aksi Kritis
  const handleConfirmAction = async () => {
    if (!confirmDialog) return;
    setSubmitting(true);
    try {
      if (confirmDialog.type === 'DELETE_BATCH') {
        await farmerApi.deleteBatch(batch.id);
        toast.success('Batch produksi berhasil dihapus.');
        navigate('/petani/batch');
        return;
      }
      if (confirmDialog.type === 'COMPLETE_BATCH') {
        await farmerApi.completeBatch(batch.id);
        toast.success('Batch produksi telah resmi diselesaikan.');
      } else if (confirmDialog.type === 'DELETE_PROCESS') {
        await farmerApi.deleteProcess(confirmDialog.target.id);
        toast.success('Catatan proses produksi dihapus.');
      } else if (confirmDialog.type === 'DELETE_HARVEST') {
        await farmerApi.deleteHarvest(confirmDialog.target.id);
        toast.success('Data lot panen dihapus.');
      } else if (confirmDialog.type === 'GENERATE_QR') {
        const res = await farmerApi.generateQr(confirmDialog.target.id);
        toast.success(res.message);
        setQrPreview(res.data);
      }
      setConfirmDialog(null);
      loadBatch();
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setConfirmDialog(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenExistingQr = async (qrId) => {
    try {
      const res = await farmerApi.getQrDetail(qrId);
      setQrPreview(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat pratinjau QR Code.'));
    }
  };

  if (loading) return <LoadingSpinner label="Memuat detail batch, timeline, dan lot panen..." />;
  if (!batch) return null;

  const statusMeta = BATCH_STATUS_META[batch.status] || BATCH_STATUS_META.BERJALAN;
  const canEditBatchAndProcess = !batch.isLocked && batch.status !== 'SELESAI';
  const canRecordHarvest = batch.status !== 'SELESAI' && batch.processes.length >= 1;

  return (
    <div className="space-y-6">
      {/* Navigasi Atas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/petani/batch"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar Batch
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {canEditBatchAndProcess && (
            <button
              type="button"
              onClick={handleOpenEditBatch}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Info Batch
            </button>
          )}

          {canEditBatchAndProcess && batch.harvests.length === 0 && (
            <button
              type="button"
              onClick={() => setConfirmDialog({ type: 'DELETE_BATCH' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Hapus Batch
            </button>
          )}

          {batch.status === 'PANEN' && (
            <button
              type="button"
              onClick={() => setConfirmDialog({ type: 'COMPLETE_BATCH' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Selesaikan Batch
            </button>
          )}
        </div>
      </div>

      {/* Banner Informasi Data Locking */}
      {batch.isLocked && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
          <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Proteksi Keaslian Aktif (Data Induk & Proses Dikunci)</p>
            <p className="text-amber-800 mt-0.5 leading-relaxed">
              Karena minimal satu QR Code telah diterbitkan pada batch ini, data induk batch dan
              seluruh timeline proses produksi kini bersifat <strong>Read-Only</strong> agar histori
              konsumen tidak dapat dimanipulasi.{' '}
              {batch.status !== 'SELESAI' &&
                'Anda tetap dapat menambahkan lot panen susulan selama batch belum diselesaikan.'}
            </p>
          </div>
        </div>
      )}

      {/* Kartu Ringkasan Batch */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs sm:text-sm font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
              {batch.batchCode}
            </span>
            <StatusBadge label={statusMeta.label} color={statusMeta.color} />
          </div>
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            Tanam: <strong className="text-slate-800">{formatDateIndo(batch.plantingDate)}</strong>
          </span>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {batch.product?.name}{' '}
            <span className="text-slate-500 font-semibold text-lg">({batch.product?.variety})</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5 mt-1">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {batch.land?.name} — {batch.land?.address} ({formatNumber(batch.land?.area)}{' '}
              {AREA_UNIT_LABELS[batch.land?.areaUnit] || batch.land?.areaUnit})
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <span className="text-xs text-slate-500 block">Sumber Benih / Bibit</span>
            <span className="font-bold text-slate-800">{batch.seedSource}</span>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <span className="text-xs text-slate-500 block">Catatan Musim Tanam</span>
            <span className="font-medium text-slate-700">{batch.notes || '-'}</span>
          </div>
        </div>
      </div>

      {/* SEKSI 1: TIMELINE PROSES PRODUKSI */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              1. Timeline Proses Produksi ({batch.processes.length} Kegiatan)
            </h2>
            <p className="text-xs text-slate-500">
              Riwayat kronologis pengolahan lahan, penanaman, pemupukan, pengairan, dan perawatan.
            </p>
          </div>

          {canEditBatchAndProcess ? (
            <button
              type="button"
              onClick={openCreateProcess}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              Catat Kegiatan
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
              <Lock className="w-3.5 h-3.5" /> Read-Only
            </span>
          )}
        </div>

        {batch.processes.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-6 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">Belum ada catatan proses produksi</p>
            <p className="text-xs text-slate-500">
              Tambahkan minimal 1 kegiatan proses produksi agar Anda dapat mencatat hasil panen pada
              batch ini.
            </p>
          </div>
        ) : (
          <ol className="relative border-l-2 border-emerald-200 ml-3 space-y-4">
            {batch.processes.map((proc, index) => (
              <li key={proc.id} className="ml-5">
                <span className="absolute -left-[11px] w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center ring-4 ring-white">
                  {index + 1}
                </span>

                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                        {PROCESS_TYPE_LABELS[proc.activityType] || proc.activityType}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {formatDateIndo(proc.activityDate)}
                      </span>
                    </div>

                    {canEditBatchAndProcess && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditProcess(proc)}
                          className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-600"
                          title="Edit kegiatan"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDialog({ type: 'DELETE_PROCESS', target: proc })
                          }
                          className="p-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600"
                          title="Hapus kegiatan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {proc.description}
                  </p>

                  {(proc.inputUsed || proc.dosage) && (
                    <div className="text-xs text-slate-600 flex items-center gap-1.5 pt-0.5">
                      <FlaskConical className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        <strong>Input:</strong> {proc.inputUsed || '-'}
                        {proc.dosage ? ` • Dosis: ${proc.dosage}` : ''}
                      </span>
                    </div>
                  )}

                  {proc.photoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoLightbox({
                          url: getAssetUrl(proc.photoUrl),
                          title: `${PROCESS_TYPE_LABELS[proc.activityType]} (${formatDateIndo(
                            proc.activityDate
                          )})`,
                        })
                      }
                      className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 pt-1 hover:underline"
                    >
                      <img
                        src={getAssetUrl(proc.photoUrl)}
                        alt="Bukti kegiatan"
                        className="w-12 h-9 object-cover rounded-lg border border-slate-300"
                      />
                      Lihat Foto Bukti
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* SEKSI 2: PENCATATAN PANEN BERTAHAP & GENERATE QR CODE */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              2. Data Panen Bertahap (Lot) & QR Code ({batch.harvests.length} Lot)
            </h2>
            <p className="text-xs text-slate-500">
              Setiap lot panen memiliki kode unik dan dapat diterbitkan tepat 1 QR Code kemasan.
            </p>
          </div>

          {canRecordHarvest ? (
            <button
              type="button"
              onClick={openCreateHarvest}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              Catat Panen Baru
            </button>
          ) : batch.status === 'SELESAI' ? (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              Panen Rampung (Batch Selesai)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
              <AlertCircle className="w-3.5 h-3.5" /> Wajib isi min. 1 proses dulu
            </span>
          )}
        </div>

        {batch.harvests.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-6 text-center text-xs sm:text-sm text-slate-500">
            Belum ada catatan hasil panen pada batch ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {batch.harvests.map((harv) => {
              const hasQr = Boolean(harv.qrCode);
              const qrSt = hasQr ? QR_STATUS_META[harv.qrCode.status] : null;
              const canMutateHarvest = !harv.isLocked && !hasQr && batch.status !== 'SELESAI';

              return (
                <div
                  key={harv.id}
                  className={`rounded-2xl border p-4 space-y-3 flex flex-col justify-between ${
                    hasQr ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-xs font-extrabold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                        {harv.lotCode}
                      </span>
                      {hasQr ? (
                        <StatusBadge label={qrSt.label} color={qrSt.color} />
                      ) : (
                        <StatusBadge label="Belum Ber-QR" color="slate" />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-slate-500 block">Tanggal Panen</span>
                        <span className="font-bold text-slate-800">
                          {formatDateIndo(harv.harvestDate)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Hasil & Kualitas</span>
                        <span className="font-bold text-slate-800">
                          {formatNumber(harv.quantity)} {harv.unit} •{' '}
                          {QUALITY_GRADE_LABELS[harv.qualityGrade] || harv.qualityGrade}
                        </span>
                      </div>
                    </div>

                    {harv.notes && (
                      <p className="text-xs text-slate-600 bg-white/80 p-2.5 rounded-lg border border-slate-100">
                        {harv.notes}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
                    {hasQr ? (
                      <button
                        type="button"
                        onClick={() => handleOpenExistingQr(harv.qrCode.id)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
                      >
                        <QrCode className="w-4 h-4" />
                        Preview & Download QR (PNG/SVG)
                      </button>
                    ) : (
                      <>
                        {canMutateHarvest && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditHarvest(harv)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({ type: 'DELETE_HARVEST', target: harv })
                              }
                              className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600"
                              title="Hapus lot panen"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDialog({ type: 'GENERATE_QR', target: harv })
                          }
                          className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
                        >
                          <QrCode className="w-4 h-4" />
                          Generate QR Code
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Edit Batch */}
      <Modal
        isOpen={editBatchOpen}
        onClose={() => setEditBatchOpen(false)}
        title="Ubah Data Induk Batch"
      >
        <form onSubmit={handleSaveBatch} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Produk Komoditas</label>
            <select
              required
              value={batchForm.productId}
              onChange={(e) => setBatchForm({ ...batchForm, productId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {productsList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.variety})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Lahan</label>
            <select
              required
              value={batchForm.landId}
              onChange={(e) => setBatchForm({ ...batchForm, landId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {landsList.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Tanam</label>
            <input
              type="date"
              required
              max={getTodayInputDate()}
              value={batchForm.plantingDate}
              onChange={(e) => setBatchForm({ ...batchForm, plantingDate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Sumber Benih</label>
            <input
              type="text"
              required
              value={batchForm.seedSource}
              onChange={(e) => setBatchForm({ ...batchForm, seedSource: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan</label>
            <textarea
              rows={2}
              value={batchForm.notes}
              onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditBatchOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah/Edit Proses Produksi */}
      <Modal
        isOpen={Boolean(processModal)}
        onClose={() => setProcessModal(null)}
        title={
          processModal?.mode === 'edit'
            ? 'Ubah Catatan Proses Produksi'
            : 'Catat Kegiatan Proses Produksi'
        }
      >
        <form onSubmit={handleSaveProcess} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Jenis Kegiatan <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={processForm.activityType}
                onChange={(e) => setProcessForm({ ...processForm, activityType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {PROCESS_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tanggal Kegiatan <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                min={batch.plantingDate}
                max={getTodayInputDate()}
                value={processForm.activityDate}
                onChange={(e) => setProcessForm({ ...processForm, activityDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Deskripsi Kegiatan <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              minLength={5}
              value={processForm.description}
              onChange={(e) => setProcessForm({ ...processForm, description: e.target.value })}
              placeholder="Jelaskan aktivitas budidaya yang dilakukan..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Input Digunakan <span className="text-slate-400 font-normal">(Opsional)</span>
              </label>
              <input
                type="text"
                value={processForm.inputUsed}
                onChange={(e) => setProcessForm({ ...processForm, inputUsed: e.target.value })}
                placeholder="Nama pupuk / pestisida nabati"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dosis / Takaran <span className="text-slate-400 font-normal">(Opsional)</span>
              </label>
              <input
                type="text"
                value={processForm.dosage}
                onChange={(e) => setProcessForm({ ...processForm, dosage: e.target.value })}
                placeholder="Contoh: 250 ml per tanaman"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Foto Bukti Kegiatan <span className="text-slate-400 font-normal">(Opsional, maks 2MB)</span>
            </label>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              <span>{processPhoto ? processPhoto.name : 'Pilih Foto Bukti'}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f && f.size > 2 * 1024 * 1024) {
                    toast.error('Ukuran foto maksimal adalah 2MB.');
                    e.target.value = '';
                    return;
                  }
                  setProcessPhoto(f || null);
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProcessModal(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Kegiatan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah/Edit Panen */}
      <Modal
        isOpen={Boolean(harvestModal)}
        onClose={() => setHarvestModal(null)}
        title={
          harvestModal?.mode === 'edit' ? 'Ubah Data Lot Panen' : 'Catat Hasil Panen (Lot Baru)'
        }
      >
        <form onSubmit={handleSaveHarvest} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tanggal Panen <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              min={batch.plantingDate}
              max={getTodayInputDate()}
              value={harvestForm.harvestDate}
              onChange={(e) => setHarvestForm({ ...harvestForm, harvestDate: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Jumlah Hasil <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={harvestForm.quantity}
                onChange={(e) => setHarvestForm({ ...harvestForm, quantity: e.target.value })}
                placeholder="Contoh: 120"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Satuan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={harvestForm.unit}
                onChange={(e) => setHarvestForm({ ...harvestForm, unit: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Grade Kualitas <span className="text-red-500">*</span>
            </label>
            <select
              value={harvestForm.qualityGrade}
              onChange={(e) => setHarvestForm({ ...harvestForm, qualityGrade: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {QUALITY_GRADES.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan Panen <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            <textarea
              rows={2}
              value={harvestForm.notes}
              onChange={(e) => setHarvestForm({ ...harvestForm, notes: e.target.value })}
              placeholder="Catatan sortasi, kadar air, atau kondisi fisik hasil panen..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setHarvestModal(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold disabled:opacity-50"
            >
              <Award className="w-4 h-4" />
              {submitting ? 'Menyimpan...' : 'Simpan Data Panen'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Aksi Kritis */}
      <ConfirmModal
        isOpen={Boolean(confirmDialog)}
        onClose={() => setConfirmDialog(null)}
        onConfirm={handleConfirmAction}
        loading={submitting}
        variant={
          confirmDialog?.type === 'GENERATE_QR' || confirmDialog?.type === 'COMPLETE_BATCH'
            ? 'primary'
            : 'danger'
        }
        title={
          confirmDialog?.type === 'GENERATE_QR'
            ? 'Terbitkan QR Code & Kunci Data?'
            : confirmDialog?.type === 'COMPLETE_BATCH'
            ? 'Selesaikan Musim Tanam (Batch)?'
            : confirmDialog?.type === 'DELETE_BATCH'
            ? 'Hapus Batch Produksi?'
            : 'Hapus Catatan?'
        }
        description={
          confirmDialog?.type === 'GENERATE_QR'
            ? `QR Code untuk lot "${confirmDialog?.target?.lotCode}" akan diterbitkan. PERHATIAN: Begitu QR Code diterbitkan, data induk batch, seluruh catatan proses produksi, dan data lot panen ini akan DIKUNCI PERMANEN (read-only) demi menjaga integritas traceability.`
            : confirmDialog?.type === 'COMPLETE_BATCH'
            ? 'Setelah status batch diubah menjadi Selesai, Anda tidak dapat lagi menambahkan catatan proses maupun lot panen baru pada batch ini.'
            : 'Tindakan penghapusan ini bersifat permanen dan tidak dapat dibatalkan.'
        }
        confirmLabel={
          confirmDialog?.type === 'GENERATE_QR'
            ? 'Ya, Terbitkan QR & Kunci Data'
            : confirmDialog?.type === 'COMPLETE_BATCH'
            ? 'Ya, Selesaikan Batch'
            : 'Ya, Hapus'
        }
      />

      {/* Modal Preview & Download QR Code */}
      <QrPreviewModal
        isOpen={Boolean(qrPreview)}
        onClose={() => setQrPreview(null)}
        qrData={qrPreview}
      />

      {/* Lightbox Foto Bukti */}
      <Modal
        isOpen={Boolean(photoLightbox)}
        onClose={() => setPhotoLightbox(null)}
        title={photoLightbox?.title || 'Foto Bukti Kegiatan'}
      >
        {photoLightbox && (
          <img
            src={photoLightbox.url}
            alt={photoLightbox.title}
            className="w-full max-h-[70vh] object-contain rounded-xl bg-slate-100"
          />
        )}
      </Modal>
    </div>
  );
}
