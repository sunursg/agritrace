/**
 * Mengembalikan tanggal hari ini dalam zona waktu Asia/Jakarta (format YYYY-MM-DD)
 */
const getTodayDateString = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

/**
 * Mengekstrak string YYYY-MM-DD dari Date object (Prisma @db.Date) atau string input
 */
const toDateString = (value) => {
  if (!value) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
    return null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return null;
};

/**
 * Mengonversi string YYYY-MM-DD menjadi objek Date UTC murni (00:00:00.000Z)
 * agar penyimpanan ke kolom MySQL @db.Date tidak bergeser karena offset timezone.
 */
const parseDateOnly = (dateStr) => {
  const normalized = toDateString(dateStr);
  if (!normalized) return null;
  return new Date(`${normalized}T00:00:00.000Z`);
};

module.exports = {
  getTodayDateString,
  toDateString,
  parseDateOnly,
};
