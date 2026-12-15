const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { getTodayDateString, toDateString, parseDateOnly } = require('../utils/date.util');
const { deleteUploadedFile } = require('../utils/file.util');

const assertBatchAllowsProcessMutation = (batch) => {
  const hasQr = (batch.harvests || []).some((h) => Boolean(h.qrCode));
  if (batch.isLocked || hasQr) {
    throw new AppError(
      'Batch sudah dikunci karena QR Code telah diterbitkan. Catatan proses produksi tidak dapat ditambah, diubah, atau dihapus.',
      423,
      'BATCH_PROCESS_LOCKED'
    );
  }

  if (batch.status === 'SELESAI') {
    throw new AppError(
      'Batch sudah berstatus Selesai sehingga catatan proses produksi tidak dapat dimodifikasi.',
      400,
      'BATCH_COMPLETED'
    );
  }
};

const validateActivityDate = (activityDate, plantingDateObj) => {
  const today = getTodayDateString();
  const plantingDateStr = toDateString(plantingDateObj);

  if (activityDate < plantingDateStr) {
    throw new AppError(
      `Tanggal kegiatan (${activityDate}) tidak boleh lebih awal dari tanggal tanam batch (${plantingDateStr}).`,
      400,
      'ACTIVITY_BEFORE_PLANTING'
    );
  }

  if (activityDate > today) {
    throw new AppError(
      'Tanggal kegiatan tidak boleh melebihi tanggal hari ini.',
      400,
      'FUTURE_ACTIVITY_DATE'
    );
  }
};

const createProcess = async (farmerId, batchId, data, photoUrl) => {
  const batch = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      harvests: { select: { id: true, qrCode: { select: { id: true } } } },
    },
  });

  if (!batch || batch.farmerId !== farmerId) {
    throw new AppError('Data batch tidak ditemukan atau bukan milik Anda.', 404, 'BATCH_NOT_FOUND');
  }

  assertBatchAllowsProcessMutation(batch);
  validateActivityDate(data.activityDate, batch.plantingDate);

  const created = await prisma.productionProcess.create({
    data: {
      batchId,
      activityType: data.activityType,
      activityDate: parseDateOnly(data.activityDate),
      description: data.description,
      inputUsed: data.inputUsed || null,
      dosage: data.dosage || null,
      photoUrl: photoUrl || null,
    },
  });

  return {
    ...created,
    activityDate: toDateString(created.activityDate),
  };
};

const updateProcess = async (farmerId, processId, data, newPhotoUrl) => {
  const existing = await prisma.productionProcess.findUnique({
    where: { id: processId },
    include: {
      batch: {
        include: {
          harvests: { select: { id: true, qrCode: { select: { id: true } } } },
        },
      },
    },
  });

  if (!existing || existing.batch.farmerId !== farmerId) {
    throw new AppError(
      'Catatan proses produksi tidak ditemukan atau bukan milik Anda.',
      404,
      'PROCESS_NOT_FOUND'
    );
  }

  assertBatchAllowsProcessMutation(existing.batch);
  validateActivityDate(data.activityDate, existing.batch.plantingDate);

  const updateData = {
    activityType: data.activityType,
    activityDate: parseDateOnly(data.activityDate),
    description: data.description,
    inputUsed: data.inputUsed || null,
    dosage: data.dosage || null,
  };

  if (newPhotoUrl) {
    updateData.photoUrl = newPhotoUrl;
  }

  const updated = await prisma.productionProcess.update({
    where: { id: processId },
    data: updateData,
  });

  if (newPhotoUrl && existing.photoUrl) {
    deleteUploadedFile(existing.photoUrl);
  }

  return {
    ...updated,
    activityDate: toDateString(updated.activityDate),
  };
};

const deleteProcess = async (farmerId, processId) => {
  const existing = await prisma.productionProcess.findUnique({
    where: { id: processId },
    include: {
      batch: {
        include: {
          _count: { select: { processes: true, harvests: true } },
          harvests: { select: { id: true, qrCode: { select: { id: true } } } },
        },
      },
    },
  });

  if (!existing || existing.batch.farmerId !== farmerId) {
    throw new AppError(
      'Catatan proses produksi tidak ditemukan atau bukan milik Anda.',
      404,
      'PROCESS_NOT_FOUND'
    );
  }

  assertBatchAllowsProcessMutation(existing.batch);

  if (existing.batch._count.harvests > 0 && existing.batch._count.processes <= 1) {
    throw new AppError(
      'Tidak dapat menghapus satu-satunya catatan proses produksi karena batch ini sudah memiliki data panen.',
      409,
      'MIN_ONE_PROCESS_REQUIRED'
    );
  }

  await prisma.productionProcess.delete({
    where: { id: processId },
  });

  if (existing.photoUrl) {
    deleteUploadedFile(existing.photoUrl);
  }

  return true;
};

module.exports = {
  createProcess,
  updateProcess,
  deleteProcess,
};
