import React, { useEffect, useState } from 'react';
import { ScanLine, ClipboardList, Search } from 'lucide-react';
import { adminApi } from '../../api/admin.api';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../api/axios';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/UiStates';
import { AUDIT_ACTION_LABELS } from '../../utils/constants';
import { formatDateTimeIndo } from '../../utils/formatters';

export function AdminScanLogsPage() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const toast = useToast();

  const fetchLogs = async (targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminApi.getScanLogs({ search, page: targetPage, limit: 15 });
      setLogs(res.data);
      setMeta(res.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat log pemindaian.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          Log Pemindaian Publik (Scan Logs)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Rekam jejak otomatis setiap penelusuran produk yang berhasil dilakukan oleh konsumen.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          fetchLogs(1);
        }}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode lot, produk, token QR, atau IP address..."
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

      {loading ? (
        <LoadingSpinner label="Memuat riwayat pemindaian..." />
      ) : logs.length === 0 ? (
        <EmptyState icon={ScanLine} title="Belum ada riwayat pemindaian" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-3.5">Waktu Pindai</th>
                  <th className="px-4 py-3.5">Komoditas & Lot</th>
                  <th className="px-4 py-3.5">Metode</th>
                  <th className="px-4 py-3.5">IP & Perangkat (User-Agent)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-800">
                      {formatDateTimeIndo(log.scannedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">
                        {log.qrCode?.harvest?.batch?.product?.name}
                      </p>
                      <p className="font-mono text-xs text-emerald-700 font-semibold">
                        {log.qrCode?.harvest?.lotCode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                        {log.scannedVia === 'QR_TOKEN' ? 'Scan QR Token' : 'Input Kode Lot'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 max-w-md text-xs text-slate-500">
                      <p className="font-mono font-semibold text-slate-700">
                        IP: {log.ipAddress || '-'}
                      </p>
                      <p className="truncate" title={log.userAgent || ''}>
                        {log.userAgent || '-'}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination
              meta={meta}
              onPageChange={(p) => {
                setPage(p);
                fetchLogs(p);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const toast = useToast();

  const fetchAudit = async (targetPage = page) => {
    try {
      setLoading(true);
      const res = await adminApi.getAuditLogs({
        action: actionFilter,
        page: targetPage,
        limit: 15,
      });
      setLogs(res.data);
      setMeta(res.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Gagal memuat audit log Admin.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchAudit(1);
  }, [actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Audit Log Aksi Administrator
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Catatan akuntabilitas permanen untuk setiap tindakan verifikasi dan moderasi Admin.
          </p>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white font-medium text-slate-700"
        >
          <option value="">Semua Jenis Tindakan</option>
          {Object.entries(AUDIT_ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat jejak audit..." />
      ) : logs.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Belum ada log audit" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <tr>
                  <th className="px-4 py-3.5">Waktu</th>
                  <th className="px-4 py-3.5">Administrator</th>
                  <th className="px-4 py-3.5">Tindakan</th>
                  <th className="px-4 py-3.5">Target & Alasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                      {formatDateTimeIndo(item.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{item.admin?.fullName}</p>
                      <p className="text-xs text-slate-500">{item.admin?.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold">
                        {AUDIT_ACTION_LABELS[item.action] || item.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 max-w-md space-y-1 text-xs">
                      <p className="font-semibold text-slate-800">
                        [{item.targetType} #{item.targetId}]{' '}
                        {item.metadata?.email || item.metadata?.lotCode || ''}
                      </p>
                      {item.reason && <p className="text-slate-600">{item.reason}</p>}
                      {item.metadata?.previousStatus && item.metadata?.newStatus && (
                        <p className="font-mono text-[11px] text-emerald-700">
                          {item.metadata.previousStatus} &rarr; {item.metadata.newStatus}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination
              meta={meta}
              onPageChange={(p) => {
                setPage(p);
                fetchAudit(p);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
