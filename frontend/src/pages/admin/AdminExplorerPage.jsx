import React, { useEffect, useState } from 'react';
import { MapPinned, Layers, Search, Eye, Lock } from 'lucide-react';
import { adminApi } from '../../api/admin.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/UiStates';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LandMapView from '../../components/maps/LandMapView';
import {
  AREA_UNIT_LABELS,
  BATCH_STATUS_META,
  LAND_STATUS_META,
  PROCESS_TYPE_LABELS,
  QUALITY_GRADE_LABELS,
} from '../../utils/constants';
import { formatDateIndo, formatNumber } from '../../utils/formatters';

export default function AdminExplorerPage() {
  const [tab, setTab] = useState('BATCHES'); // 'BATCHES' | 'LANDS'
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedLand, setSelectedLand] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const toast = useToast();

  const fetchData = async (targetPage = page) => {
    try {
      setLoading(true);
      if (tab === 'BATCHES') {
        const res = await adminApi.getAllBatches({ search, page: targetPage, limit: 12 });
        setItems(res.data);
        setMeta(res.meta);
      } else {
        const res = await adminApi.getAllLands({ search, page: targetPage, limit: 12 });
        setItems(res.data);
        setMeta(res.meta);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat data sistem.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchData(1);
  }, [tab]);

  const openBatchDetail = async (batchId) => {
    setLoadingDetail(true);
    try {
      const res = await adminApi.getBatchDetail(batchId);
      setSelectedBatch(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Data Seluruh Sistem (Read-Only)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Tinjauan transparan atas seluruh lahan pertanian dan batch produksi tanpa mengubah data
          asli petani.
        </p>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('BATCHES')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              tab === 'BATCHES'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Seluruh Batch Produksi
          </button>
          <button
            type="button"
            onClick={() => setTab('LANDS')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              tab === 'LANDS'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <MapPinned className="w-4 h-4" />
            Seluruh Data Lahan
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchData(1);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === 'BATCHES'
                  ? 'Cari kode batch, produk, lahan, atau nama petani...'
                  : 'Cari nama lahan, desa, atau nama petani...'
              }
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
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat data..." />
      ) : items.length === 0 ? (
        <EmptyState title="Data tidak ditemukan" />
      ) : tab === 'BATCHES' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-3.5">Kode Batch & Komoditas</th>
                  <th className="px-4 py-3.5">Petani & Lahan</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Proses / Panen</th>
                  <th className="px-4 py-3.5 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((b) => {
                  const st = BATCH_STATUS_META[b.status] || BATCH_STATUS_META.BERJALAN;
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-emerald-700">
                            {b.batchCode}
                          </span>
                          {b.isLocked && <Lock className="w-3.5 h-3.5 text-amber-600" />}
                        </div>
                        <p className="font-bold text-slate-900 mt-0.5">
                          {b.product?.name} ({b.product?.variety})
                        </p>
                        <p className="text-xs text-slate-500">
                          Tanam: {formatDateIndo(b.plantingDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-800">{b.farmer?.fullName}</p>
                        <p className="text-xs text-slate-500">{b.land?.name}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge label={st.label} color={st.color} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {b._count?.processes || 0} proses • {b._count?.harvests || 0} lot
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={loadingDetail}
                          onClick={() => openBatchDetail(b.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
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
                fetchData(p);
              }}
            />
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-3.5">Nama Lahan & Desa</th>
                  <th className="px-4 py-3.5">Pemilik (Petani)</th>
                  <th className="px-4 py-3.5">Luas & Jenis Tanah</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Peta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((l) => {
                  const st = LAND_STATUS_META[l.status] || LAND_STATUS_META.ACTIVE;
                  return (
                    <tr key={l.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-900">{l.name}</p>
                        <p className="text-xs text-slate-500">{l.address}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-slate-800">{l.farmer?.fullName}</p>
                        <p className="text-xs text-slate-500">{l.farmer?.farmerGroup || '-'}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        {formatNumber(l.area)} {AREA_UNIT_LABELS[l.areaUnit] || l.areaUnit} •{' '}
                        {l.soilType}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge label={st.label} color={st.color} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLand(l)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800"
                        >
                          <MapPinned className="w-3.5 h-3.5" /> Peta
                        </button>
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
                fetchData(p);
              }}
            />
          </div>
        </div>
      )}

      {/* Modal Peta Lahan */}
      <Modal
        isOpen={Boolean(selectedLand)}
        onClose={() => setSelectedLand(null)}
        title={selectedLand ? `Lokasi Lahan: ${selectedLand.name}` : 'Peta Lahan'}
        subtitle={selectedLand?.address}
      >
        {selectedLand && <LandMapView land={selectedLand} heightClass="h-72" />}
      </Modal>

      {/* Modal Read-Only Detail Batch */}
      <Modal
        isOpen={Boolean(selectedBatch)}
        onClose={() => setSelectedBatch(null)}
        title={selectedBatch ? `Detail Batch ${selectedBatch.batchCode}` : 'Detail Batch'}
        subtitle={
          selectedBatch
            ? `${selectedBatch.product?.name} — Petani: ${selectedBatch.farmer?.fullName}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedBatch && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 block">Lahan</span>
                <span className="font-bold text-slate-900">{selectedBatch.land?.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Tanggal Tanam</span>
                <span className="font-bold text-slate-900">
                  {formatDateIndo(selectedBatch.plantingDate)}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 block">Sumber Benih</span>
                <span className="font-semibold text-slate-800">{selectedBatch.seedSource}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-2">
                Timeline Proses Produksi ({selectedBatch.processes?.length || 0})
              </h4>
              <div className="space-y-2">
                {selectedBatch.processes?.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl border border-slate-200 bg-white space-y-1"
                  >
                    <div className="flex justify-between font-bold text-emerald-800">
                      <span>{PROCESS_TYPE_LABELS[p.activityType] || p.activityType}</span>
                      <span className="text-slate-500">{formatDateIndo(p.activityDate)}</span>
                    </div>
                    <p className="text-slate-700">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-2">
                Data Panen ({selectedBatch.harvests?.length || 0} Lot)
              </h4>
              <div className="space-y-2">
                {selectedBatch.harvests?.map((h) => (
                  <div
                    key={h.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-mono font-bold text-slate-900">{h.lotCode}</p>
                      <p className="text-slate-600">
                        {formatDateIndo(h.harvestDate)} • {formatNumber(h.quantity)} {h.unit} (
                        {QUALITY_GRADE_LABELS[h.qualityGrade] || h.qualityGrade})
                      </p>
                    </div>
                    <StatusBadge
                      label={h.qrCode ? `QR ${h.qrCode.status}` : 'Belum QR'}
                      color={
                        h.qrCode
                          ? h.qrCode.status === 'ACTIVE'
                            ? 'emerald'
                            : 'red'
                          : 'slate'
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
