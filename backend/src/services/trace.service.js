const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { toDateString } = require('../utils/date.util');

/**
 * Penelusuran Publik Konsumen Tanpa Login
 * KEAMANAN KETAT: Explicit field selection agar email, nomor HP, dan alamat rumah petani TIDAK PERNAH terekspos.
 */
const traceProductByCode = async (rawCode, { ipAddress = null, userAgent = null } = {}) => {
  const cleaned = String(rawCode || '').trim();
  if (!cleaned) {
    throw new AppError('Kode penelusuran wajib diisi.', 400, 'EMPTY_TRACE_CODE');
  }

  const isLotSearch = cleaned.toUpperCase().startsWith('LOT-');
  const normalizedLot = cleaned.toUpperCase();

  const qrRecord = await prisma.qrCode.findFirst({
    where: isLotSearch
      ? {
          harvest: {
            lotCode: normalizedLot,
          },
        }
      : {
          OR: [
            { qrToken: cleaned.toLowerCase() },
            { harvest: { lotCode: normalizedLot } },
          ],
        },
    select: {
      id: true,
      qrToken: true,
      status: true,
      statusReason: true,
      moderatedAt: true,
      createdAt: true,
      harvest: {
        select: {
          id: true,
          lotCode: true,
          harvestDate: true,
          quantity: true,
          unit: true,
          qualityGrade: true,
          notes: true,
          batch: {
            select: {
              id: true,
              batchCode: true,
              plantingDate: true,
              seedSource: true,
              status: true,
              notes: true,
              // HANYA NAMA PETANI & NAMA KELOMPOK TANI YANG BOLEH TAMPIL KE PUBLIK
              farmer: {
                select: {
                  fullName: true,
                  farmerGroup: true,
                },
              },
              product: {
                select: {
                  name: true,
                  category: true,
                  variety: true,
                  unit: true,
                  description: true,
                  photoUrl: true,
                },
              },
              land: {
                select: {
                  name: true,
                  address: true, // Desa/kecamatan lokasi lahan pertanian
                  latitude: true,
                  longitude: true,
                  area: true,
                  areaUnit: true,
                  soilType: true,
                  photoUrl: true,
                },
              },
              processes: {
                orderBy: [{ activityDate: 'asc' }, { id: 'asc' }],
                select: {
                  id: true,
                  activityType: true,
                  activityDate: true,
                  description: true,
                  inputUsed: true,
                  dosage: true,
                  photoUrl: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!qrRecord) {
    throw new AppError(
      'Data produk dengan kode QR atau kode lot tersebut tidak ditemukan di AgriTrace. Pastikan kode yang Anda masukkan sesuai.',
      404,
      'QR_NOT_FOUND'
    );
  }

  if (qrRecord.status === 'INACTIVE') {
    throw new AppError(
      'QR Code pada kemasan produk ini telah dinonaktifkan oleh Administrator AgriTrace demi perlindungan konsumen.',
      403,
      'QR_INACTIVE',
      {
        lotCode: qrRecord.harvest.lotCode,
        productName: qrRecord.harvest.batch.product.name,
        statusReason: qrRecord.statusReason,
        moderatedAt: qrRecord.moderatedAt,
      }
    );
  }

  const scannedVia =
    qrRecord.qrToken.toLowerCase() === cleaned.toLowerCase() ? 'QR_TOKEN' : 'LOT_CODE';

  await prisma.scanLog.create({
    data: {
      qrCodeId: qrRecord.id,
      scannedVia,
      ipAddress: ipAddress ? String(ipAddress).slice(0, 64) : null,
      userAgent: userAgent ? String(userAgent).slice(0, 500) : null,
    },
  });

  const totalScans = await prisma.scanLog.count({
    where: { qrCodeId: qrRecord.id },
  });

  const { batch } = qrRecord.harvest;

  return {
    verification: {
      isVerified: true,
      qrStatus: qrRecord.status,
      qrToken: qrRecord.qrToken,
      issuedAt: qrRecord.createdAt,
      totalScans,
      scannedVia,
    },
    product: batch.product,
    batch: {
      batchCode: batch.batchCode,
      plantingDate: toDateString(batch.plantingDate),
      seedSource: batch.seedSource,
      status: batch.status,
      notes: batch.notes,
    },
    harvest: {
      lotCode: qrRecord.harvest.lotCode,
      harvestDate: toDateString(qrRecord.harvest.harvestDate),
      quantity: Number(qrRecord.harvest.quantity),
      unit: qrRecord.harvest.unit,
      qualityGrade: qrRecord.harvest.qualityGrade,
      notes: qrRecord.harvest.notes,
    },
    land: {
      name: batch.land.name,
      address: batch.land.address,
      latitude: Number(batch.land.latitude),
      longitude: Number(batch.land.longitude),
      area: Number(batch.land.area),
      areaUnit: batch.land.areaUnit,
      soilType: batch.land.soilType,
      photoUrl: batch.land.photoUrl,
    },
    producer: {
      farmerName: batch.farmer.fullName,
      farmerGroup: batch.farmer.farmerGroup || 'Petani Mandiri',
    },
    timeline: batch.processes.map((proc) => ({
      id: proc.id,
      activityType: proc.activityType,
      activityDate: toDateString(proc.activityDate),
      description: proc.description,
      inputUsed: proc.inputUsed,
      dosage: proc.dosage,
      photoUrl: proc.photoUrl,
    })),
  };
};

module.exports = {
  traceProductByCode,
};
