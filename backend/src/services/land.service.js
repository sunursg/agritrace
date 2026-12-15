const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { deleteUploadedFile } = require('../utils/file.util');

const serializeLand = (land) => {
  if (!land) return null;
  const batches = land.batches || [];
  const hasActiveBatch = batches.some((b) => b.status === 'BERJALAN' || b.status === 'PANEN');
  const hasLockedBatch = batches.some((b) => b.isLocked);
  const totalBatches = land._count?.batches ?? batches.length;

  const { batches: _omitted, ...rest } = land;
  return {
    ...rest,
    latitude: Number(land.latitude),
    longitude: Number(land.longitude),
    area: Number(land.area),
    totalBatches,
    hasActiveBatch,
    hasLockedBatch,
    canDelete: totalBatches === 0,
    canDeactivate: !hasActiveBatch,
  };
};

const listLands = async (farmerId, { status, search } = {}) => {
  const where = { farmerId };
  if (status && ['ACTIVE', 'INACTIVE'].includes(status)) {
    where.status = status;
  }
  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q } },
      { address: { contains: q } },
      { soilType: { contains: q } },
    ];
  }

  const lands = await prisma.land.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      batches: {
        select: { id: true, status: true, isLocked: true },
      },
      _count: {
        select: { batches: true },
      },
    },
  });

  return lands.map(serializeLand);
};

const getLandById = async (farmerId, landId) => {
  const land = await prisma.land.findUnique({
    where: { id: landId },
    include: {
      batches: {
        select: { id: true, batchCode: true, status: true, isLocked: true },
      },
      _count: {
        select: { batches: true },
      },
    },
  });

  if (!land || land.farmerId !== farmerId) {
    throw new AppError('Data lahan tidak ditemukan atau bukan milik Anda.', 404, 'LAND_NOT_FOUND');
  }

  return serializeLand(land);
};

const createLand = async (farmerId, data, photoUrl) => {
  const created = await prisma.land.create({
    data: {
      farmerId,
      name: data.name,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      area: data.area,
      areaUnit: data.areaUnit,
      soilType: data.soilType,
      photoUrl: photoUrl || null,
      status: 'ACTIVE',
    },
    include: {
      batches: { select: { id: true, status: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  return serializeLand(created);
};

const updateLand = async (farmerId, landId, data, newPhotoUrl) => {
  const existing = await prisma.land.findUnique({
    where: { id: landId },
    include: {
      batches: { select: { id: true, status: true, isLocked: true } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError('Data lahan tidak ditemukan atau bukan milik Anda.', 404, 'LAND_NOT_FOUND');
  }

  const hasLockedBatch = existing.batches.some((b) => b.isLocked);
  if (hasLockedBatch) {
    const latDiff = Math.abs(Number(existing.latitude) - Number(data.latitude));
    const lngDiff = Math.abs(Number(existing.longitude) - Number(data.longitude));
    if (latDiff > 0.0001 || lngDiff > 0.0001) {
      throw new AppError(
        'Koordinat lokasi lahan tidak dapat diubah karena sudah terikat pada QR Code traceability yang telah diterbitkan.',
        423,
        'LAND_COORDINATES_LOCKED'
      );
    }
  }

  const updateData = {
    name: data.name,
    address: data.address,
    latitude: data.latitude,
    longitude: data.longitude,
    area: data.area,
    areaUnit: data.areaUnit,
    soilType: data.soilType,
  };

  if (newPhotoUrl) {
    updateData.photoUrl = newPhotoUrl;
  }

  const updated = await prisma.land.update({
    where: { id: landId },
    data: updateData,
    include: {
      batches: { select: { id: true, status: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  if (newPhotoUrl && existing.photoUrl) {
    deleteUploadedFile(existing.photoUrl);
  }

  return serializeLand(updated);
};

const updateLandStatus = async (farmerId, landId, status) => {
  const existing = await prisma.land.findUnique({
    where: { id: landId },
    include: {
      batches: {
        select: { id: true, batchCode: true, status: true, isLocked: true },
      },
      _count: { select: { batches: true } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError('Data lahan tidak ditemukan atau bukan milik Anda.', 404, 'LAND_NOT_FOUND');
  }

  if (status === 'INACTIVE') {
    const activeBatches = existing.batches.filter(
      (b) => b.status === 'BERJALAN' || b.status === 'PANEN'
    );
    if (activeBatches.length > 0) {
      const codes = activeBatches.map((b) => b.batchCode).join(', ');
      throw new AppError(
        `Lahan tidak dapat dinonaktifkan karena sedang digunakan pada batch aktif (${codes}) yang berstatus Berjalan atau Panen.`,
        409,
        'LAND_IN_ACTIVE_BATCH'
      );
    }
  }

  const updated = await prisma.land.update({
    where: { id: landId },
    data: { status },
    include: {
      batches: { select: { id: true, status: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  return serializeLand(updated);
};

const deleteLand = async (farmerId, landId) => {
  const existing = await prisma.land.findUnique({
    where: { id: landId },
    include: {
      _count: { select: { batches: true } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError('Data lahan tidak ditemukan atau bukan milik Anda.', 404, 'LAND_NOT_FOUND');
  }

  if (existing._count.batches > 0) {
    throw new AppError(
      'Lahan yang sudah pernah dipakai oleh batch produksi tidak boleh dihapus permanen. Silakan gunakan tombol Nonaktifkan Lahan.',
      409,
      'LAND_HAS_BATCH_HISTORY'
    );
  }

  await prisma.land.delete({
    where: { id: landId },
  });

  if (existing.photoUrl) {
    deleteUploadedFile(existing.photoUrl);
  }

  return true;
};

module.exports = {
  listLands,
  getLandById,
  createLand,
  updateLand,
  updateLandStatus,
  deleteLand,
};
