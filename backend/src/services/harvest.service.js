const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { getTodayDateString, toDateString, parseDateOnly } = require('../utils/date.util');
const { generateLotCode } = require('../utils/codeGenerator.util');

const validateHarvestDate = (harvestDate, plantingDateObj) => {
  const today = getTodayDateString();
  const plantingDateStr = toDateString(plantingDateObj);

  if (harvestDate < plantingDateStr) {
    throw new AppError(
      `Tanggal panen (${harvestDate}) tidak boleh lebih awal dari tanggal tanam batch (${plantingDateStr}).`,
      400,
      'HARVEST_BEFORE_PLANTING'
    );
  }

  if (harvestDate > today) {
    throw new AppError(
      'Tanggal panen tidak boleh melebihi tanggal hari ini.',
      400,
      'FUTURE_HARVEST_DATE'
    );
  }
};

const createHarvest = async (farmerId, batchId, data) => {
  const batch = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      _count: { select: { processes: true } },
    },
  });

  if (!batch || batch.farmerId !== farmerId) {
    throw new AppError('Data batch tidak ditemukan atau bukan milik Anda.', 404, 'BATCH_NOT_FOUND');
  }

  if (batch.status === 'SELESAI') {
    throw new AppError(
      'Tidak dapat menambah catatan panen karena status batch sudah Selesai.',
      400,
      'BATCH_COMPLETED'
    );
  }

  if (batch._count.processes < 1) {
    throw new AppError(
      'Batch wajib memiliki minimal 1 catatan proses produksi sebelum dapat mencatat hasil panen.',
      400,
      'NO_PROCESS_RECORDED'
    );
  }

  validateHarvestDate(data.harvestDate, batch.plantingDate);

  const created = await prisma.$transaction(async (tx) => {
    const lotCode = await generateLotCode(tx, data.harvestDate);

    const harvest = await tx.harvest.create({
      data: {
        lotCode,
        batchId,
        harvestDate: parseDateOnly(data.harvestDate),
        quantity: data.quantity,
        unit: data.unit,
        qualityGrade: data.qualityGrade,
        notes: data.notes || null,
        isLocked: false,
      },
      include: {
        qrCode: true,
      },
    });

    if (batch.status === 'BERJALAN') {
      await tx.productionBatch.update({
        where: { id: batchId },
        data: { status: 'PANEN' },
      });
    }

    return harvest;
  });

  return {
    ...created,
    harvestDate: toDateString(created.harvestDate),
    quantity: Number(created.quantity),
  };
};

const updateHarvest = async (farmerId, harvestId, data) => {
  const existing = await prisma.harvest.findUnique({
    where: { id: harvestId },
    include: {
      batch: true,
      qrCode: true,
    },
  });

  if (!existing || existing.batch.farmerId !== farmerId) {
    throw new AppError(
      'Data lot panen tidak ditemukan atau bukan milik Anda.',
      404,
      'HARVEST_NOT_FOUND'
    );
  }

  if (existing.isLocked || existing.qrCode) {
    throw new AppError(
      'Data lot panen ini telah dikunci (read-only) karena QR Code sudah diterbitkan.',
      423,
      'HARVEST_LOCKED'
    );
  }

  if (existing.batch.status === 'SELESAI') {
    throw new AppError(
      'Data lot panen tidak dapat diubah karena status batch sudah Selesai.',
      400,
      'BATCH_COMPLETED'
    );
  }

  validateHarvestDate(data.harvestDate, existing.batch.plantingDate);

  const updated = await prisma.harvest.update({
    where: { id: harvestId },
    data: {
      harvestDate: parseDateOnly(data.harvestDate),
      quantity: data.quantity,
      unit: data.unit,
      qualityGrade: data.qualityGrade,
      notes: data.notes || null,
    },
    include: {
      qrCode: true,
    },
  });

  return {
    ...updated,
    harvestDate: toDateString(updated.harvestDate),
    quantity: Number(updated.quantity),
  };
};

const deleteHarvest = async (farmerId, harvestId) => {
  const existing = await prisma.harvest.findUnique({
    where: { id: harvestId },
    include: {
      batch: true,
      qrCode: true,
    },
  });

  if (!existing || existing.batch.farmerId !== farmerId) {
    throw new AppError(
      'Data lot panen tidak ditemukan atau bukan milik Anda.',
      404,
      'HARVEST_NOT_FOUND'
    );
  }

  if (existing.isLocked || existing.qrCode) {
    throw new AppError(
      'Data lot panen yang sudah memiliki QR Code telah dikunci dan tidak dapat dihapus.',
      423,
      'HARVEST_LOCKED'
    );
  }

  if (existing.batch.status === 'SELESAI') {
    throw new AppError(
      'Data lot panen tidak dapat dihapus karena status batch sudah Selesai.',
      400,
      'BATCH_COMPLETED'
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.harvest.delete({
      where: { id: harvestId },
    });

    const remainingCount = await tx.harvest.count({
      where: { batchId: existing.batchId },
    });

    if (remainingCount === 0 && !existing.batch.isLocked) {
      await tx.productionBatch.update({
        where: { id: existing.batchId },
        data: { status: 'BERJALAN' },
      });
    }
  });

  return true;
};

module.exports = {
  createHarvest,
  updateHarvest,
  deleteHarvest,
};
