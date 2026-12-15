export const USER_STATUS_META = {
  PENDING: {
    label: 'Menunggu Verifikasi',
    color: 'amber',
  },
  ACTIVE: {
    label: 'Aktif',
    color: 'emerald',
  },
  REJECTED: {
    label: 'Ditolak',
    color: 'red',
  },
  INACTIVE: {
    label: 'Nonaktif',
    color: 'slate',
  },
};

export const LAND_STATUS_META = {
  ACTIVE: { label: 'Aktif', color: 'emerald' },
  INACTIVE: { label: 'Nonaktif', color: 'slate' },
};

export const BATCH_STATUS_META = {
  BERJALAN: { label: 'Sedang Berjalan', color: 'sky' },
  PANEN: { label: 'Masa Panen', color: 'amber' },
  SELESAI: { label: 'Selesai', color: 'emerald' },
};

export const QR_STATUS_META = {
  ACTIVE: { label: 'Aktif & Terverifikasi', color: 'emerald' },
  INACTIVE: { label: 'Dinonaktifkan Admin', color: 'red' },
};

export const PROCESS_TYPES = [
  { value: 'PENGOLAHAN_LAHAN', label: 'Pengolahan Lahan' },
  { value: 'PENANAMAN', label: 'Penanaman' },
  { value: 'PEMUPUKAN', label: 'Pemupukan' },
  { value: 'PENGAIRAN', label: 'Pengairan / Irigasi' },
  { value: 'PENGENDALIAN_HAMA', label: 'Pengendalian Hama & Penyakit' },
  { value: 'PERAWATAN_LAIN', label: 'Perawatan Lainnya' },
];

export const PROCESS_TYPE_LABELS = Object.fromEntries(
  PROCESS_TYPES.map((item) => [item.value, item.label])
);

export const QUALITY_GRADES = [
  { value: 'GRADE_A', label: 'Grade A (Premium / Utama)' },
  { value: 'GRADE_B', label: 'Grade B (Menengah)' },
  { value: 'GRADE_C', label: 'Grade C (Ekonomis)' },
  { value: 'STANDAR', label: 'Standar' },
];

export const QUALITY_GRADE_LABELS = {
  GRADE_A: 'Grade A (Premium)',
  GRADE_B: 'Grade B',
  GRADE_C: 'Grade C',
  STANDAR: 'Standar',
};

export const AREA_UNITS = [
  { value: 'M2', label: 'm² (Meter Persegi)' },
  { value: 'HEKTAR', label: 'Hektar (Ha)' },
];

export const AREA_UNIT_LABELS = {
  M2: 'm²',
  HEKTAR: 'Hektar',
};

export const CATEGORY_OPTIONS = [
  'Sayuran Buah',
  'Sayuran Daun',
  'Sayuran Bumbu',
  'Buah-buahan',
  'Pangan & Serealia',
  'Perkebunan',
  'Rempah & Rimpang',
  'Kacang-kacangan & Umbi',
];

export const SOIL_TYPE_OPTIONS = [
  'Andosol Vulkanik',
  'Latosol',
  'Regosol',
  'Aluvial',
  'Humus Organik',
  'Lempung Berpasir',
  'Grumusol',
  'Podsolik Merah Kuning',
];

export const PRODUCT_UNIT_OPTIONS = ['kg', 'ikat', 'pack', 'keranjang', 'kuintal', 'ton', 'karung'];

export const AUDIT_ACTION_LABELS = {
  CREATE_ADMIN: 'Tambah Admin Baru',
  APPROVE_FARMER: 'Setujui Pendaftaran Petani',
  REJECT_FARMER: 'Tolak Pendaftaran Petani',
  ACTIVATE_USER: 'Aktifkan Akun Pengguna',
  DEACTIVATE_USER: 'Nonaktifkan Akun Pengguna',
  RESET_USER_PASSWORD: 'Reset Password Pengguna',
  DEACTIVATE_QR: 'Nonaktifkan QR Code',
  ACTIVATE_QR: 'Aktifkan Kembali QR Code',
};
