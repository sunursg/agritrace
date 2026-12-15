const prisma = require('../config/prisma');
const { toDateString } = require('../utils/date.util');

const getFarmerDashboard = async (farmerId) => {
  const [
    activeLands,
    inactiveLands,
    totalProducts,
    runningBatches,
    harvestBatches,
    completedBatches,
    totalHarvests,
    activeQrCodes,
    inactiveQrCodes,
    totalScans,
    recentBatches,
    recentScans,
  ] = await Promise.all([
    prisma.land.count({ where: { farmerId, status: 'ACTIVE' } }),
    prisma.land.count({ where: { farmerId, status: 'INACTIVE' } }),
    prisma.product.count({ where: { farmerId } }),
    prisma.productionBatch.count({ where: { farmerId, status: 'BERJALAN' } }),
    prisma.productionBatch.count({ where: { farmerId, status: 'PANEN' } }),
    prisma.productionBatch.count({ where: { farmerId, status: 'SELESAI' } }),
    prisma.harvest.count({ where: { batch: { farmerId } } }),
    prisma.qrCode.count({ where: { generatedById: farmerId, status: 'ACTIVE' } }),
    prisma.qrCode.count({ where: { generatedById: farmerId, status: 'INACTIVE' } }),
    prisma.scanLog.count({ where: { qrCode: { generatedById: farmerId } } }),
    prisma.productionBatch.findMany({
      where: { farmerId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        product: { select: { id: true, name: true, variety: true, unit: true } },
        land: { select: { id: true, name: true, address: true } },
        _count: { select: { processes: true, harvests: true } },
      },
    }),
    prisma.scanLog.findMany({
      where: { qrCode: { generatedById: farmerId } },
      orderBy: { scannedAt: 'desc' },
      take: 5,
      include: {
        qrCode: {
          select: {
            id: true,
            qrToken: true,
            harvest: {
              select: {
                lotCode: true,
                batch: {
                  select: {
                    batchCode: true,
                    product: { select: { name: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  return {
    stats: {
      lands: { active: activeLands, inactive: inactiveLands, total: activeLands + inactiveLands },
      products: totalProducts,
      batches: {
        berjalan: runningBatches,
        panen: harvestBatches,
        selesai: completedBatches,
        total: runningBatches + harvestBatches + completedBatches,
      },
      harvests: totalHarvests,
      qrCodes: {
        active: activeQrCodes,
        inactive: inactiveQrCodes,
        total: activeQrCodes + inactiveQrCodes,
      },
      totalScans,
    },
    recentBatches: recentBatches.map((b) => ({
      ...b,
      plantingDate: toDateString(b.plantingDate),
    })),
    recentScans,
  };
};

module.exports = {
  getFarmerDashboard,
};
