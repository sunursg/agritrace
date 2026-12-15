const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Membuat file PNG gradien sederhana yang valid tanpa library eksternal
 * agar foto sampel lahan, produk, dan bukti kegiatan langsung tampil rapi secara lokal.
 */
function createSamplePng(filePath, topRgb, bottomRgb) {
  const width = 480;
  const height = 320;

  // CRC32 Lookup Table
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const typeBuf = Buffer.from(type, 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcInput = Buffer.concat([typeBuf, data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(crcInput), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowSize = 1 + width * 3;
  const rawData = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // filter None
    const t = y / (height - 1);
    const rBase = Math.round(topRgb[0] * (1 - t) + bottomRgb[0] * t);
    const gBase = Math.round(topRgb[1] * (1 - t) + bottomRgb[1] * t);
    const bBase = Math.round(topRgb[2] * (1 - t) + bottomRgb[2] * t);

    for (let x = 0; x < width; x++) {
      // Tambahkan pola garis diagonal lembut ala perbukitan kebun
      const wave = Math.sin((x + y * 0.6) / 28) * 10;
      const px = rowOffset + 1 + x * 3;
      rawData[px] = Math.max(0, Math.min(255, Math.round(rBase + wave)));
      rawData[px + 1] = Math.max(0, Math.min(255, Math.round(gBase + wave)));
      rawData[px + 2] = Math.max(0, Math.min(255, Math.round(bBase + wave)));
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const pngBuffer = Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, pngBuffer);
}

function seedSampleImages() {
  const uploadsRoot = path.resolve(__dirname, '../uploads');
  const samples = [
    { rel: 'lands/seed-lahan-lembang.png', top: [16, 185, 129], bottom: [6, 95, 70] },
    { rel: 'lands/seed-lahan-cibodas.png', top: [52, 211, 153], bottom: [21, 128, 61] },
    { rel: 'lands/seed-lahan-kaliurang.png', top: [34, 197, 94], bottom: [20, 83, 45] },
    { rel: 'products/seed-kopi-arabika.png', top: [146, 64, 14], bottom: [69, 26, 3] },
    { rel: 'products/seed-tomat-organik.png', top: [239, 68, 68], bottom: [153, 27, 27] },
    { rel: 'products/seed-cabai-keriting.png', top: [220, 38, 38], bottom: [127, 29, 29] },
    { rel: 'products/seed-beras-merah.png', top: [185, 28, 28], bottom: [87, 83, 78] },
    { rel: 'processes/seed-olah-lahan.png', top: [120, 53, 15], bottom: [68, 64, 60] },
    { rel: 'processes/seed-penanaman.png', top: [74, 222, 128], bottom: [22, 101, 52] },
    { rel: 'processes/seed-pemupukan.png', top: [16, 185, 129], bottom: [4, 120, 87] },
  ];

  for (const item of samples) {
    const fullPath = path.join(uploadsRoot, item.rel);
    createSamplePng(fullPath, item.top, item.bottom);
  }
}

const d = (yyyyMmDd) => new Date(`${yyyyMmDd}T00:00:00.000Z`);

async function main() {
  console.log('🌱 Memulai proses seeding database AgriTrace...');

  seedSampleImages();

  // Bersihkan data secara berurutan sesuai foreign key
  await prisma.scanLog.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.qrCode.deleteMany();
  await prisma.harvest.deleteMany();
  await prisma.productionProcess.deleteMany();
  await prisma.productionBatch.deleteMany();
  await prisma.product.deleteMany();
  await prisma.land.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password123!', 10);
  const now = new Date();

  // 1. Akun Admin
  const admin = await prisma.user.create({
    data: {
      fullName: 'Administrator AgriTrace',
      email: 'admin@agritrace.id',
      passwordHash,
      phone: '081122334455',
      address: 'Jl. Pertanian Nusantara No. 1, Kota Bandung, Jawa Barat',
      role: 'ADMIN',
      status: 'ACTIVE',
      verifiedAt: now,
    },
  });

  // 2. Akun Petani Terverifikasi (ACTIVE) - Budi Santoso
  const farmerBudi = await prisma.user.create({
    data: {
      fullName: 'Budi Santoso',
      email: 'budi@agritrace.id',
      passwordHash,
      phone: '081234567890',
      address: 'Kp. Sukamaju RT 04 RW 02, Desa Cikole, Lembang (Alamat Rumah Pribadi)',
      farmerGroup: 'Kelompok Tani Harapan Mukti',
      role: 'PETANI',
      status: 'ACTIVE',
      verifiedAt: now,
      verifiedById: admin.id,
    },
  });

  // 3. Akun Petani Terverifikasi (ACTIVE) - Siti Rahmawati
  const farmerSiti = await prisma.user.create({
    data: {
      fullName: 'Siti Rahmawati',
      email: 'siti@agritrace.id',
      passwordHash,
      phone: '081398765432',
      address: 'Dusun Kaliurang Timur RT 02 RW 05, Pakem, Sleman (Alamat Rumah Pribadi)',
      farmerGroup: 'Gapoktan Organik Merapi',
      role: 'PETANI',
      status: 'ACTIVE',
      verifiedAt: now,
      verifiedById: admin.id,
    },
  });

  // 4. Akun Petani Menunggu Verifikasi (PENDING)
  const farmerPending = await prisma.user.create({
    data: {
      fullName: 'Agus Pratama',
      email: 'agus.pending@agritrace.id',
      passwordHash,
      phone: '085711223344',
      address: 'Desa Pangalengan, Kab. Bandung, Jawa Barat',
      farmerGroup: 'Kelompok Tani Malabar Sejahtera',
      role: 'PETANI',
      status: 'PENDING',
    },
  });

  // 5. Akun Petani Ditolak (REJECTED)
  const farmerRejected = await prisma.user.create({
    data: {
      fullName: 'Rina Kartika',
      email: 'rina.ditolak@agritrace.id',
      passwordHash,
      phone: '087855667788',
      address: 'Desa Ciwidey, Kab. Bandung',
      farmerGroup: 'Tani Mandiri',
      role: 'PETANI',
      status: 'REJECTED',
      rejectionReason:
        'Data alamat desa dan nomor registrasi kelompok tani belum lengkap. Silakan perbarui profil Anda dengan nama lengkap kelompok tani resmi desa.',
      verifiedById: admin.id,
      verifiedAt: now,
    },
  });

  // 6. Akun Petani Dinonaktifkan (INACTIVE)
  const farmerInactive = await prisma.user.create({
    data: {
      fullName: 'Doni Kusuma',
      email: 'doni.nonaktif@agritrace.id',
      passwordHash,
      phone: '089612344321',
      address: 'Kec. Garut Kota, Kab. Garut',
      farmerGroup: 'Tani Garut Lestari',
      role: 'PETANI',
      status: 'INACTIVE',
    },
  });

  // ==================== DATA LAHAN ====================
  const landTangkuban = await prisma.land.create({
    data: {
      farmerId: farmerBudi.id,
      name: 'Kebun Lereng Tangkuban Blok A',
      address: 'Desa Cikole, Kec. Lembang, Kab. Bandung Barat',
      latitude: -6.80345,
      longitude: 107.61824,
      area: 2500,
      areaUnit: 'M2',
      soilType: 'Andosol Vulkanik',
      photoUrl: '/uploads/lands/seed-lahan-lembang.png',
      status: 'ACTIVE',
    },
  });

  // Lahan tanpa batch sama sekali -> siap diuji hapus permanen / nonaktifkan
  await prisma.land.create({
    data: {
      farmerId: farmerBudi.id,
      name: 'Blok Sawah Cibodas Timur',
      address: 'Desa Cibodas, Kec. Lembang, Kab. Bandung Barat',
      latitude: -6.82113,
      longitude: 107.63541,
      area: 1.2,
      areaUnit: 'HEKTAR',
      soilType: 'Latosol Cokelat',
      photoUrl: '/uploads/lands/seed-lahan-cibodas.png',
      status: 'ACTIVE',
    },
  });

  // Lahan nonaktif
  await prisma.land.create({
    data: {
      farmerId: farmerBudi.id,
      name: 'Lahan Cadangan Cisarua',
      address: 'Desa Jambudipa, Kec. Cisarua, Kab. Bandung Barat',
      latitude: -6.8142,
      longitude: 107.5621,
      area: 800,
      areaUnit: 'M2',
      soilType: 'Lempung Berpasir',
      status: 'INACTIVE',
    },
  });

  const landKaliurang = await prisma.land.create({
    data: {
      farmerId: farmerSiti.id,
      name: 'Kebun Organik Lereng Merapi',
      address: 'Desa Hargobinangun, Kec. Pakem, Kab. Sleman, DIY',
      latitude: -7.61842,
      longitude: 110.42518,
      area: 0.85,
      areaUnit: 'HEKTAR',
      soilType: 'Regosol Abu Vulkanik',
      photoUrl: '/uploads/lands/seed-lahan-kaliurang.png',
      status: 'ACTIVE',
    },
  });

  // ==================== DATA PRODUK ====================
  const prodKopi = await prisma.product.create({
    data: {
      farmerId: farmerBudi.id,
      name: 'Kopi Arabika Java Preanger',
      category: 'Perkebunan',
      variety: 'Sigararutang',
      unit: 'kg',
      description:
        'Biji kopi Arabika dataran tinggi Lembang (1.350 mdpl) yang dibudidayakan secara ramah lingkungan dengan naungan pohon pinus dan pupuk kompos organik.',
      photoUrl: '/uploads/products/seed-kopi-arabika.png',
    },
  });

  const prodTomat = await prisma.product.create({
    data: {
      farmerId: farmerBudi.id,
      name: 'Tomat Beef Organik',
      category: 'Sayuran Buah',
      variety: 'Momotaro',
      unit: 'kg',
      description:
        'Tomat berdaging tebal dan manis segar tanpa residu pestisida sintetis, dipanen pada tingkat kematangan optimal.',
      photoUrl: '/uploads/products/seed-tomat-organik.png',
    },
  });

  const prodCabai = await prisma.product.create({
    data: {
      farmerId: farmerBudi.id,
      name: 'Cabai Merah Keriting Segar',
      category: 'Sayuran Bumbu',
      variety: 'Lado F1',
      unit: 'kg',
      description: 'Cabai merah keriting berkualitas tinggi dengan tingkat kepedasan khas pegunungan.',
      photoUrl: '/uploads/products/seed-cabai-keriting.png',
    },
  });

  const prodBeras = await prisma.product.create({
    data: {
      farmerId: farmerSiti.id,
      name: 'Beras Merah Organik Merapi',
      category: 'Pangan & Serealia',
      variety: 'Mandel Handayani',
      unit: 'pack',
      description:
        'Beras merah pulen kaya serat yang diairi mata air pegunungan Merapi dengan sistem SRI organik.',
      photoUrl: '/uploads/products/seed-beras-merah.png',
    },
  });

  // ==================== SKENARIO A: BATCH SELESAI + 2 QR AKTIF ====================
  const batchKopi = await prisma.productionBatch.create({
    data: {
      batchCode: 'BTC-20260910-001',
      farmerId: farmerBudi.id,
      productId: prodKopi.id,
      landId: landTangkuban.id,
      plantingDate: d('2026-09-10'),
      seedSource: 'Balai Penelitian Tanaman Industri & Penyegar (Balittri) Bersertifikat',
      notes: 'Blok panen utama musim gugur dengan pengawasan mutu ketat.',
      status: 'SELESAI',
      isLocked: true,
      lockedAt: new Date('2026-11-20T09:00:00Z'),
      completedAt: new Date('2026-11-28T10:00:00Z'),
    },
  });

  await prisma.productionProcess.createMany({
    data: [
      {
        batchId: batchKopi.id,
        activityType: 'PENGOLAHAN_LAHAN',
        activityDate: d('2026-09-10'),
        description: 'Penggemburan tanah terasering, pembuatan lubang tanam 60x60 cm, dan pencampuran kompos.',
        inputUsed: 'Kompos Kotoran Domba Fermentasi & Dolomit',
        dosage: '5 kg per lubang tanam',
        photoUrl: '/uploads/processes/seed-olah-lahan.png',
      },
      {
        batchId: batchKopi.id,
        activityType: 'PENANAMAN',
        activityDate: d('2026-09-12'),
        description: 'Penanaman bibit unggul Sigararutang sehat bebas nematoda pada pagi hari.',
        inputUsed: 'Mikoriza Hayati Akar',
        dosage: '20 gram per tanaman',
        photoUrl: '/uploads/processes/seed-penanaman.png',
      },
      {
        batchId: batchKopi.id,
        activityType: 'PEMUPUKAN',
        activityDate: d('2026-10-02'),
        description: 'Aplikasi pupuk organik cair fase generatif pengisian buah ceri kopi.',
        inputUsed: 'Pupuk Organik Cair (POC) Kulit Kopi & Molase',
        dosage: '250 ml per pohon (pengenceran 1:10)',
        photoUrl: '/uploads/processes/seed-pemupukan.png',
      },
      {
        batchId: batchKopi.id,
        activityType: 'PENGAIRAN',
        activityDate: d('2026-10-20'),
        description: 'Irigasi tetes terjadwal menjaga kelembapan tanah vulkanik selama pekan cerah.',
        inputUsed: 'Air Mata Air Pegunungan Terfiltrasi',
        dosage: '4 liter per pohon',
      },
      {
        batchId: batchKopi.id,
        activityType: 'PENGENDALIAN_HAMA',
        activityDate: d('2026-11-05'),
        description: 'Pemasangan perangkap atraktan organik dan penyemprotan agensia hayati pencegah penggerek buah kopi.',
        inputUsed: 'Jamur Agensia Hayati Beauveria bassiana',
        dosage: '5 gram per liter air',
      },
    ],
  });

  const harvestKopi1 = await prisma.harvest.create({
    data: {
      lotCode: 'LOT-20261120-001',
      batchId: batchKopi.id,
      harvestDate: d('2026-11-20'),
      quantity: 120.0,
      unit: 'kg',
      qualityGrade: 'GRADE_A',
      notes: 'Petik merah murni (100% red cherry), sortasi rambang air, kadar air green bean 12%.',
      isLocked: true,
    },
  });

  const harvestKopi2 = await prisma.harvest.create({
    data: {
      lotCode: 'LOT-20261127-001',
      batchId: batchKopi.id,
      harvestDate: d('2026-11-27'),
      quantity: 85.5,
      unit: 'kg',
      qualityGrade: 'GRADE_B',
      notes: 'Panen tahap kedua, petik merah selektif, proses pengeringan para-para rumah kaca.',
      isLocked: true,
    },
  });

  const qrKopi1 = await prisma.qrCode.create({
    data: {
      harvestId: harvestKopi1.id,
      qrToken: '550e8400-e29b-41d4-a716-446655440001',
      status: 'ACTIVE',
      generatedById: farmerBudi.id,
    },
  });

  const qrKopi2 = await prisma.qrCode.create({
    data: {
      harvestId: harvestKopi2.id,
      qrToken: '550e8400-e29b-41d4-a716-446655440002',
      status: 'ACTIVE',
      generatedById: farmerBudi.id,
    },
  });

  // ==================== SKENARIO B: BATCH PANEN BERTAHAP (1 QR AKTIF, 1 LOT BELUM QR) ====================
  const batchTomat = await prisma.productionBatch.create({
    data: {
      batchCode: 'BTC-20261005-001',
      farmerId: farmerBudi.id,
      productId: prodTomat.id,
      landId: landTangkuban.id,
      plantingDate: d('2026-10-05'),
      seedSource: 'Benih Hibrida Momotaro Bersertifikat Organik',
      notes: 'Budidaya rumah kasa (screen house) bebas lalat buah.',
      status: 'PANEN',
      isLocked: true,
      lockedAt: new Date('2026-12-01T08:30:00Z'),
    },
  });

  await prisma.productionProcess.createMany({
    data: [
      {
        batchId: batchTomat.id,
        activityType: 'PENGOLAHAN_LAHAN',
        activityDate: d('2026-10-05'),
        description: 'Pembuatan bedengan tinggi dan pemasangan mulsa plastik perak hitam.',
        inputUsed: 'Pupuk Kandang Ayam Matang & Trichoderma',
        dosage: '2 kg per meter persegi',
        photoUrl: '/uploads/processes/seed-olah-lahan.png',
      },
      {
        batchId: batchTomat.id,
        activityType: 'PENANAMAN',
        activityDate: d('2026-10-07'),
        description: 'Pindah tanam bibit tomat umur 21 HSS dengan jarak tanam 50x60 cm.',
        photoUrl: '/uploads/processes/seed-penanaman.png',
      },
      {
        batchId: batchTomat.id,
        activityType: 'PEMUPUKAN',
        activityDate: d('2026-10-28'),
        description: 'Pemupukan susulan kalium organik dan kalsium cangkang telur cegah busuk ujung buah.',
        inputUsed: 'Ekstrak Abu Sabut Kelapa & Kalsium Organik',
        dosage: '200 ml per tanaman',
        photoUrl: '/uploads/processes/seed-pemupukan.png',
      },
      {
        batchId: batchTomat.id,
        activityType: 'PERAWATAN_LAIN',
        activityDate: d('2026-11-12'),
        description: 'Pemasangan ajir bambu dan pemangkasan tunas air (wiwilan) rutin.',
      },
    ],
  });

  const harvestTomat1 = await prisma.harvest.create({
    data: {
      lotCode: 'LOT-20261201-001',
      batchId: batchTomat.id,
      harvestDate: d('2026-12-01'),
      quantity: 65.0,
      unit: 'kg',
      qualityGrade: 'GRADE_A',
      notes: 'Panen perdana tandan bawah, ukuran seragam 180-220 gram/buah.',
      isLocked: true,
    },
  });

  // Lot kedua sengaja belum di-generate QR agar penguji bisa langsung klik Generate QR / Edit Lot!
  await prisma.harvest.create({
    data: {
      lotCode: 'LOT-20261205-001',
      batchId: batchTomat.id,
      harvestDate: d('2026-12-05'),
      quantity: 48.0,
      unit: 'kg',
      qualityGrade: 'GRADE_A',
      notes: 'Panen tahap kedua tandan tengah, kondisi segar siap kemas.',
      isLocked: false,
    },
  });

  const qrTomat1 = await prisma.qrCode.create({
    data: {
      harvestId: harvestTomat1.id,
      qrToken: '550e8400-e29b-41d4-a716-446655440003',
      status: 'ACTIVE',
      generatedById: farmerBudi.id,
    },
  });

  // ==================== SKENARIO C: BATCH BERJALAN (BELUM DIKUNCI) ====================
  const batchCabai = await prisma.productionBatch.create({
    data: {
      batchCode: 'BTC-20261118-001',
      farmerId: farmerBudi.id,
      productId: prodCabai.id,
      landId: landTangkuban.id,
      plantingDate: d('2026-11-18'),
      seedSource: 'Penangkar Benih Hortikultura Jawa Barat (Label Biru)',
      notes: 'Sedang fase pertumbuhan vegetatif aktif.',
      status: 'BERJALAN',
      isLocked: false,
    },
  });

  await prisma.productionProcess.createMany({
    data: [
      {
        batchId: batchCabai.id,
        activityType: 'PENGOLAHAN_LAHAN',
        activityDate: d('2026-11-18'),
        description: 'Sterilisasi media bedengan dengan kapur pertanian dan kompos.',
        inputUsed: 'Kapur Dolomit & Kompos',
        dosage: '150 gram per lubang',
      },
      {
        batchId: batchCabai.id,
        activityType: 'PENANAMAN',
        activityDate: d('2026-11-20'),
        description: 'Penanaman bibit cabai sehat pada sore hari.',
      },
    ],
  });

  // ==================== SKENARIO D: QR DINONAKTIFKAN OLEH ADMIN ====================
  const batchBeras = await prisma.productionBatch.create({
    data: {
      batchCode: 'BTC-20260815-001',
      farmerId: farmerSiti.id,
      productId: prodBeras.id,
      landId: landKaliurang.id,
      plantingDate: d('2026-08-15'),
      seedSource: 'Benih Lokal Mandel Organik Sleman',
      status: 'SELESAI',
      isLocked: true,
      lockedAt: new Date('2026-11-25T10:00:00Z'),
      completedAt: new Date('2026-11-26T10:00:00Z'),
    },
  });

  await prisma.productionProcess.createMany({
    data: [
      {
        batchId: batchBeras.id,
        activityType: 'PENGOLAHAN_LAHAN',
        activityDate: d('2026-08-15'),
        description: 'Pembajakan sawah berlumpur dan pembenaman jerami kompos.',
        inputUsed: 'Kompos Jerami & MOL Lokal',
        dosage: '2 ton per hektar',
      },
      {
        batchId: batchBeras.id,
        activityType: 'PENANAMAN',
        activityDate: d('2026-08-20'),
        description: 'Tanam bibit muda tunggal metode SRI jarak 25x25 cm.',
      },
      {
        batchId: batchBeras.id,
        activityType: 'PENGAIRAN',
        activityDate: d('2026-09-15'),
        description: 'Pengairan berselang (intermittent irrigation) untuk aerasi perakaran.',
      },
      {
        batchId: batchBeras.id,
        activityType: 'PENGENDALIAN_HAMA',
        activityDate: d('2026-10-10'),
        description: 'Penyemprotan pestisida nabati ekstrak daun mimba dan serai wangi.',
        inputUsed: 'Ekstrak Daun Mimba & Serai Wangi',
        dosage: '10 ml per liter air',
      },
    ],
  });

  const harvestBeras1 = await prisma.harvest.create({
    data: {
      lotCode: 'LOT-20261125-001',
      batchId: batchBeras.id,
      harvestDate: d('2026-11-25'),
      quantity: 200.0,
      unit: 'pack',
      qualityGrade: 'GRADE_A',
      notes: 'Kemasan vakum 1 kg per pack.',
      isLocked: true,
    },
  });

  const qrBerasInactive = await prisma.qrCode.create({
    data: {
      harvestId: harvestBeras1.id,
      qrToken: '550e8400-e29b-41d4-a716-446655440004',
      status: 'INACTIVE',
      statusReason:
        'Ditemukan indikasi duplikasi stiker cetak pada kemasan pihak ketiga; QR dinonaktifkan sementara untuk verifikasi lapangan.',
      generatedById: farmerSiti.id,
      moderatedById: admin.id,
      moderatedAt: now,
    },
  });

  // ==================== SCAN LOGS & AUDIT LOGS SAMPEL ====================
  await prisma.scanLog.createMany({
    data: [
      {
        qrCodeId: qrKopi1.id,
        scannedVia: 'QR_TOKEN',
        ipAddress: '114.122.104.21',
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130.0 Mobile Safari/537.36',
      },
      {
        qrCodeId: qrKopi1.id,
        scannedVia: 'LOT_CODE',
        ipAddress: '182.253.40.12',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) Mobile/15E148',
      },
      {
        qrCodeId: qrKopi2.id,
        scannedVia: 'QR_TOKEN',
        ipAddress: '36.72.210.88',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0 Safari/537.36',
      },
      {
        qrCodeId: qrTomat1.id,
        scannedVia: 'QR_TOKEN',
        ipAddress: '103.147.8.45',
        userAgent: 'Mozilla/5.0 (Linux; Android 13; Samsung SM-A546E) Chrome/130.0 Mobile',
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        adminId: admin.id,
        action: 'APPROVE_FARMER',
        targetType: 'USER',
        targetId: farmerBudi.id,
        reason: 'Data kelompok tani dan lokasi lahan valid.',
        metadata: { email: farmerBudi.email, previousStatus: 'PENDING', newStatus: 'ACTIVE' },
        ipAddress: '127.0.0.1',
      },
      {
        adminId: admin.id,
        action: 'APPROVE_FARMER',
        targetType: 'USER',
        targetId: farmerSiti.id,
        reason: 'Dokumen Gapoktan Organik Merapi sesuai.',
        metadata: { email: farmerSiti.email, previousStatus: 'PENDING', newStatus: 'ACTIVE' },
        ipAddress: '127.0.0.1',
      },
      {
        adminId: admin.id,
        action: 'REJECT_FARMER',
        targetType: 'USER',
        targetId: farmerRejected.id,
        reason: farmerRejected.rejectionReason,
        metadata: { email: farmerRejected.email, previousStatus: 'PENDING', newStatus: 'REJECTED' },
        ipAddress: '127.0.0.1',
      },
      {
        adminId: admin.id,
        action: 'DEACTIVATE_USER',
        targetType: 'USER',
        targetId: farmerInactive.id,
        reason: 'Akun sudah tidak beroperasi atas permintaan pengurus.',
        metadata: { email: farmerInactive.email, previousStatus: 'ACTIVE', newStatus: 'INACTIVE' },
        ipAddress: '127.0.0.1',
      },
      {
        adminId: admin.id,
        action: 'DEACTIVATE_QR',
        targetType: 'QR_CODE',
        targetId: qrBerasInactive.id,
        reason: qrBerasInactive.statusReason,
        metadata: {
          lotCode: harvestBeras1.lotCode,
          qrToken: qrBerasInactive.qrToken,
          previousStatus: 'ACTIVE',
          newStatus: 'INACTIVE',
        },
        ipAddress: '127.0.0.1',
      },
    ],
  });

  console.log('✅ Seeding database AgriTrace selesai!');
  console.log('------------------------------------------------------------');
  console.log('Akun Demo (Password semua akun: Password123!):');
  console.log('  [ADMIN]          admin@agritrace.id');
  console.log('  [PETANI ACTIVE]  budi@agritrace.id');
  console.log('  [PETANI ACTIVE]  siti@agritrace.id');
  console.log('  [PETANI PENDING] agus.pending@agritrace.id');
  console.log('  [PETANI REJECT]  rina.ditolak@agritrace.id');
  console.log('  [INACTIVE]       doni.nonaktif@agritrace.id');
  console.log('Contoh Kode Trace Publik Aktif:');
  console.log('  - Lot Code : LOT-20261120-001 (atau QR Token: 550e8400-e29b-41d4-a716-446655440001)');
  console.log('  - Lot Code : LOT-20261201-001 (atau QR Token: 550e8400-e29b-41d4-a716-446655440003)');
  console.log('Contoh Kode Trace QR Dinonaktifkan Admin:');
  console.log('  - Lot Code : LOT-20261125-001 (atau QR Token: 550e8400-e29b-41d4-a716-446655440004)');
  console.log('------------------------------------------------------------');
}

main()
  .catch((err) => {
    console.error('❌ Gagal menjalankan seeder:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
