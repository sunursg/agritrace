const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { getTodayDateString, toDateString, parseDateOnly } = require('../utils/date.util');
const { generateBatchCode } = require('../utils/codeGenerator.util');
const { buildTraceUrl } = require('../utils/qrGenerator.util');

const serializeBatchDetail = (batch) => {
  if (!batch) return null;
  const hasAnyQr = (batch.harvests || []).some((h) => Boolean(h.qrCode));
  const effectiveLocked = Boolean(batch.isLocked || hasAnyQr);

  return {
    ...batch,
    isLocked: effectiveLocked,
    plantingDate: toDateString(batch.plantingDate),
    land: batch.land
      ? {
          ...batch.land,
          latitude: Number(batch.land.latitude),
          longitude: Number(batch.land.longitude),
          area: Number(batch.land.area),
        }
      : null,
    processes: (batch.processes || []).map((p) => ({
      ...p,
      activityDate: toDateString(p.activityDate),
    })),
    harvests: (batch.harvests || []).map((h) => ({
      ...h,
      harvestDate: toDateString(h.harvestDate),
      quantity: Number(h.quantity),
      isLocked: Boolean(h.isLocked || h.qrCode),
      qrCode: h.qrCode
        ? {
            ...h.qrCode,
            traceUrl: buildTraceUrl(h.qrCode.qrToken),
          }
        : null,
    })),
  };
};

const listBatches = async (farmerId, { status, landId, productId, search } = {}) => {
  const where = { farmerId };
  if (status && ['BERJALAN', 'PANEN', 'SELESAI'].includes(status)) {
    where.status = status;
  }
  if (landId) {
    where.landId = Number(landId);
  }
  if (productId) {
    where.productId = Number(productId);
  }
  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { batchCode: { contains: q } },
      { seedSource: { contains: q } },
      { product: { name: { contains: q } } },
      { land: { name: { contains: q } } },
    ];
  }

  const batches = await prisma.productionBatch.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        select: { id: true, name: true, category: true, variety: true, unit: true, photoUrl: true },
      },
      land: {
        select: { id: true, name: true, address: true, area: true, areaUnit: true, status: true },
      },
      harvests: {
        select: {
          id: true,
          lotCode: true,
          quantity: true,
          unit: true,
          qrCode: { select: { id: true, qrToken: true, status: true } },
        },
      },
      _count: {
        select: { processes: true, harvests: true },
      },
    },
  });

  return batches.map((b) => ({
    ...b,
    plantingDate: toDateString(b.plantingDate),
    isLocked: Boolean(b.isLocked || b.harvests.some((h) => Boolean(h.qrCode))),
    land: b.land ? { ...b.land, area: Number(b.land.area) } : null,
    harvests: b.harvests.map((h) => ({ ...h, quantity: Number(h.quantity) })),
  }));
};

const getBatchById = async (farmerId, batchId) => {
  const batch = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      product: true,
      land: true,
      processes: {
        orderBy: [{ activityDate: 'asc' }, { id: 'asc' }],
      },
      harvests: {
        orderBy: [{ harvestDate: 'asc' }, { id: 'asc' }],
        include: {
          qrCode: {
            include: {
              _count: { select: { scanLogs: true } },
            },
          },
        },
      },
    },
  });

  if (!batch || batch.farmerId !== farmerId) {
    throw new AppError('Data batch tidak ditemukan atau bukan milik Anda.', 404, 'BATCH_NOT_FOUND');
  }

  return serializeBatchDetail(batch);
};

const createBatch = async (farmerId, { productId, landId, plantingDate, seedSource, notes }) => {
  const today = getTodayDateString();
  if (plantingDate > today) {
    throw new AppError(
      'Tanggal tanam tidak boleh melebihi tanggal hari ini.',
      400,
      'FUTURE_PLANTING_DATE'
    );
  }

  const [product, land] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId } }),
    prisma.land.findUnique({ where: { id: landId } }),
  ]);

  if (!product || product.farmerId !== farmerId) {
    throw new AppError('Produk tidak ditemukan atau bukan milik Anda.', 404, 'PRODUCT_NOT_FOUND');
  }

  if (!land || land.farmerId !== farmerId) {
    throw new AppError('Lahan tidak ditemukan atau bukan milik Anda.', 404, 'LAND_NOT_FOUND');
  }

  if (land.status !== 'ACTIVE') {
    throw new AppError(
      'Lahan yang dipilih sedang berstatus Nonaktif. Pilih lahan yang berstatus Aktif.',
      400,
      'LAND_NOT_ACTIVE'
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    const batchCode = await generateBatchCode(tx, plantingDate);
    return tx.productionBatch.create({
      data: {
        batchCode,
        farmerId,
        productId,
        landId,
        plantingDate: parseDateOnly(plantingDate),
        seedSource,
        notes: notes || null,
        status: 'BERJALAN',
        isLocked: false,
      },
      include: {
        product: true,
        land: true,
        processes: true,
        harvests: { include: { qrCode: true } },
      },
    });
  });

  return serializeBatchDetail(created);
};

const updateBatch = async (
  farmerId,
  batchId,
  { productId, landId, plantingDate, seedSource, notes }
) => {
  const existing = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      processes: { select: { activityDate: true } },
      harvests: { select: { harvestDate: true, qrCode: { select: { id: true } } } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError('Data batch tidak ditemukan atau bukan milik Anda.', 404, 'BATCH_NOT_FOUND');
  }

  const hasAnyQr = existing.harvests.some((h) => Boolean(h.qrCode));
  if (existing.isLocked || hasAnyQr) {
    throw new AppError(
      'Data induk batch telah dikunci karena QR Code sudah diterbitkan dan tidak dapat diubah.',
      423,
      'BATCH_LOCKED'
    );
  }

  if (existing.status === 'SELESAI') {
    throw new AppError(
      'Data induk batch tidak dapat diubah karena status batch sudah Selesai.',
      400,
      'BATCH_COMPLETED'
    );
  }

  const today = getTodayDateString();
  if (plantingDate > today) {
    throw new AppError(
      'Tanggal tanam tidak boleh melebihi tanggal hari ini.',
      400,
      'FUTURE_PLANTING_DATE'
    );
  }

  // Pastikan tanggal tanam baru tidak mendahului kegiatan/panen yang sudah tercatat
  for (const proc of existing.processes) {
    const actDate = toDateString(proc.activityDate);
    if (actDate && plantingDate > actDate) {
      throw new AppError(
        `Tanggal tanam tidak boleh lebih akhir dari tanggal proses produksi yang sudah tercatat (${actDate}).`,
        400,
        'PLANTING_AFTER_PROCESS'
      );
    }
  }

  for (const harv of existing.harvests) {
    const harvDate = toDateString(harv.harvestDate);
    if (harvDate && plantingDate > harvDate) {
      throw new AppError(
        `Tanggal tanam tidak boleh lebih akhir dari tanggal panen yang sudah tercatat (${harvDate}).`,
        400,
        'PLANTING_AFTER_HARVEST'
      );
    }
  }

  const [product, land] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId } }),
    prisma.land.findUnique({ where: { id: landId } }),
  ]);

  if (!product || product.farmerId !== farmerId) {
    throw new AppError('Produk tidak ditemukan atau bukan milik Anda.', 404, 'PRODUCT_NOT_FOUND');
  }

  if (!land || land.farmerId !== farmerId) {
    throw new AppError('Lahan tidak ditemukan atau bukan milik Anda.', 404, 'LAND_NOT_FOUND');
  }

  if (land.status !== 'ACTIVE' && land.id !== existing.landId) {
    throw new AppError('Lahan yang dipilih sedang tidak aktif.', 400, 'LAND_NOT_ACTIVE');
  }

  const updated = await prisma.productionBatch.update({
    where: { id: batchId },
    data: {
      productId,
      landId,
      plantingDate: parseDateOnly(plantingDate),
      seedSource,
      notes: notes || null,
    },
    include: {
      product: true,
      land: true,
      processes: { orderBy: [{ activityDate: 'asc' }, { id: 'asc' }] },
      harvests: {
        orderBy: [{ harvestDate: 'asc' }, { id: 'asc' }],
        include: { qrCode: true },
      },
    },
  });

  return serializeBatchDetail(updated);
};

const deleteBatch = async (farmerId, batchId) => {
  const existing = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      processes: { select: { photoUrl: true } },
      harvests: { select: { id: true, qrCode: { select: { id: true } } } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError('Data batch tidak ditemukan atau bukan milik Anda.', 404, 'BATCH_NOT_FOUND');
  }

  const hasAnyQr = existing.harvests.some((h) => Boolean(h.qrCode));
  if (existing.isLocked || hasAnyQr) {
    throw new AppError(
      'Batch yang sudah memiliki QR Code terkunci permanen dan tidak dapat dihapus.',
      423,
      'BATCH_LOCKED'
    );
  }

  if (existing.harvests.length > 0) {
    throw new AppError(
      'Batch yang sudah memiliki catatan panen tidak dapat dihapus.',
      409,
      'BATCH_HAS_HARVESTS'
    );
  }

  await prisma.productionBatch.delete({
    where: { id: batchId },
  });

  return true;
};

const completeBatch = async (farmerId, batchId) => {
  const existing = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      _count: { select: { harvests: true } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError('Data batch tidak ditemukan atau bukan milik Anda.', 404, 'BATCH_NOT_FOUND');
  }

  if (existing.status === 'SELESAI') {
    throw new AppError('Batch ini sudah berstatus Selesai.', 400, 'ALREADY_COMPLETED');
  }

  if (existing._count.harvests < 1 || existing.status !== 'PANEN') {
    throw new AppError(
      'Batch wajib memiliki minimal 1 data panen sebelum dapat diselesaikan.',
      400,
      'NO_HARVEST_YET'
    );
  }

  const updated = await prisma.productionBatch.update({
    where: { id: batchId },
    data: {
      status: 'SELESAI',
      completedAt: new Date(),
    },
    include: {
      product: true,
      land: true,
      processes: { orderBy: [{ activityDate: 'asc' }, { id: 'asc' }] },
      harvests: {
        orderBy: [{ harvestDate: 'asc' }, { id: 'asc' }],
        include: {
          qrCode: { include: { _count: { select: { scanLogs: true } } } },
        },
      },
    },
  });

  return serializeBatchDetail(updated);
};

module.exports = {
  listBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  completeBatch,
};
