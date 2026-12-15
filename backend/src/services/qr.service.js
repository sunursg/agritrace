const crypto = require('crypto');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { toDateString } = require('../utils/date.util');
const {
  buildTraceUrl,
  generateQrDataUrl,
  generateQrPngBuffer,
  generateQrSvgString,
} = require('../utils/qrGenerator.util');

const generateQrForHarvest = async (farmerId, harvestId) => {
  const harvest = await prisma.harvest.findUnique({
    where: { id: harvestId },
    include: {
      batch: {
        include: {
          product: { select: { name: true, variety: true } },
        },
      },
      qrCode: true,
    },
  });

  if (!harvest || harvest.batch.farmerId !== farmerId) {
    throw new AppError(
      'Data lot panen tidak ditemukan atau bukan milik Anda.',
      404,
      'HARVEST_NOT_FOUND'
    );
  }

  if (harvest.qrCode) {
    throw new AppError(
      'Lot panen ini sudah memiliki QR Code. Satu lot panen hanya boleh memiliki 1 QR Code.',
      409,
      'QR_ALREADY_EXISTS'
    );
  }

  const qrToken = crypto.randomUUID();
  const now = new Date();

  const qrRecord = await prisma.$transaction(async (tx) => {
    const createdQr = await tx.qrCode.create({
      data: {
        harvestId: harvest.id,
        qrToken,
        status: 'ACTIVE',
        generatedById: farmerId,
      },
    });

    await tx.harvest.update({
      where: { id: harvest.id },
      data: { isLocked: true },
    });

    await tx.productionBatch.update({
      where: { id: harvest.batchId },
      data: {
        isLocked: true,
        lockedAt: harvest.batch.lockedAt || now,
      },
    });

    return createdQr;
  });

  const traceUrl = buildTraceUrl(qrRecord.qrToken);
  const qrDataUrl = await generateQrDataUrl(qrRecord.qrToken);

  return {
    ...qrRecord,
    lotCode: harvest.lotCode,
    batchCode: harvest.batch.batchCode,
    productName: harvest.batch.product.name,
    traceUrl,
    qrDataUrl,
  };
};

const listFarmerQrCodes = async (farmerId, { status, search } = {}) => {
  const where = { generatedById: farmerId };
  if (status && ['ACTIVE', 'INACTIVE'].includes(status)) {
    where.status = status;
  }
  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { qrToken: { contains: q } },
      { harvest: { lotCode: { contains: q } } },
      { harvest: { batch: { batchCode: { contains: q } } } },
      { harvest: { batch: { product: { name: { contains: q } } } } },
    ];
  }

  const qrCodes = await prisma.qrCode.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      harvest: {
        select: {
          id: true,
          lotCode: true,
          harvestDate: true,
          quantity: true,
          unit: true,
          qualityGrade: true,
          batch: {
            select: {
              id: true,
              batchCode: true,
              product: { select: { id: true, name: true, variety: true, category: true } },
              land: { select: { id: true, name: true, address: true } },
            },
          },
        },
      },
      _count: {
        select: { scanLogs: true },
      },
    },
  });

  return Promise.all(
    qrCodes.map(async (qr) => ({
      ...qr,
      traceUrl: buildTraceUrl(qr.qrToken),
      qrDataUrl: await generateQrDataUrl(qr.qrToken),
      totalScans: qr._count.scanLogs,
      harvest: {
        ...qr.harvest,
        harvestDate: toDateString(qr.harvest.harvestDate),
        quantity: Number(qr.harvest.quantity),
      },
    }))
  );
};

const getFarmerQrDetail = async (farmerId, qrId) => {
  const qr = await prisma.qrCode.findUnique({
    where: { id: qrId },
    include: {
      harvest: {
        include: {
          batch: {
            include: {
              product: { select: { id: true, name: true, variety: true, category: true } },
              land: { select: { id: true, name: true, address: true } },
            },
          },
        },
      },
      _count: {
        select: { scanLogs: true },
      },
    },
  });

  if (!qr || qr.generatedById !== farmerId) {
    throw new AppError(
      'QR Code tidak ditemukan atau bukan milik Anda.',
      404,
      'QR_NOT_FOUND'
    );
  }

  const qrDataUrl = await generateQrDataUrl(qr.qrToken);

  return {
    ...qr,
    traceUrl: buildTraceUrl(qr.qrToken),
    qrDataUrl,
    totalScans: qr._count.scanLogs,
    harvest: {
      ...qr.harvest,
      harvestDate: toDateString(qr.harvest.harvestDate),
      quantity: Number(qr.harvest.quantity),
    },
  };
};

const getQrDownloadPayload = async (user, qrId, format = 'png') => {
  const qr = await prisma.qrCode.findUnique({
    where: { id: qrId },
    include: {
      harvest: {
        select: {
          lotCode: true,
          batch: { select: { farmerId: true } },
        },
      },
    },
  });

  if (!qr) {
    throw new AppError('QR Code tidak ditemukan.', 404, 'QR_NOT_FOUND');
  }

  // Petani hanya boleh mengunduh QR miliknya; Admin boleh mengunduh QR mana pun
  if (user.role !== 'ADMIN' && qr.generatedById !== user.id) {
    throw new AppError('Anda tidak memiliki akses untuk mengunduh QR Code ini.', 403, 'FORBIDDEN');
  }

  const safeLotCode = qr.harvest.lotCode.replace(/[^a-zA-Z0-9_-]/g, '');

  if (format === 'svg') {
    const svgContent = await generateQrSvgString(qr.qrToken);
    return {
      contentType: 'image/svg+xml',
      filename: `AgriTrace-${safeLotCode}.svg`,
      content: Buffer.from(svgContent, 'utf-8'),
    };
  }

  const pngBuffer = await generateQrPngBuffer(qr.qrToken);
  return {
    contentType: 'image/png',
    filename: `AgriTrace-${safeLotCode}.png`,
    content: pngBuffer,
  };
};

module.exports = {
  generateQrForHarvest,
  listFarmerQrCodes,
  getFarmerQrDetail,
  getQrDownloadPayload,
};
