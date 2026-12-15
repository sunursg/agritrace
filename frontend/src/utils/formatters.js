const BACKEND_ORIGIN = (import.meta.env.VITE_BACKEND_ORIGIN || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

export const getAssetUrl = (relativePath) => {
  if (!relativePath) return null;
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  return `${BACKEND_ORIGIN}${relativePath.startsWith('/') ? '' : '/'}${relativePath}`;
};

export const formatDateIndo = (dateStr) => {
  if (!dateStr) return '-';
  const clean = typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T00:00:00`)
    : new Date(dateStr);

  if (Number.isNaN(clean.getTime())) return String(dateStr);

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(clean);
};

export const formatDateTimeIndo = (isoStr) => {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return String(isoStr);

  return (
    new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(d) + ' WIB'
  );
};

export const formatNumber = (num, maxFraction = 2) => {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return '0';
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: maxFraction,
  }).format(Number(num));
};

export const getTodayInputDate = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};
