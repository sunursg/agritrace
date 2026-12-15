const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { toDateString } = require('../utils/date.util');
const { buildTraceUrl, generateQrDataUrl } = require('../utils/qrGenerator.util');
const {
  sendVerificationNotification,
  sendAdminPasswordResetNotification,
} = require('../utils/mailer.util');
const { recordAuditLog } = require('./audit.service');

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '15', 10) || 15));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const getAdminDashboard = async () => {
  const [
    farmersPending,
    farmersActive,
    farmersRejected,
    farmersInactive,
    totalAdmins,
    totalLands,
    totalProducts,
    batchesRunning,
    batchesHarvest,
    batchesCompleted,
    qrActive,
    qrInactive,
    totalScans,
    recentPendingFarmers,
    recentScans,
    recentAudits,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'PETANI', status: 'PENDING' } }),
    prisma.user.count({ where: { role: 'PETANI', status: 'ACTIVE' } }),
    prisma.user.count({ where: { role: 'PETANI', status: 'REJECTED' } }),
    prisma.user.count({ where: { role: 'PETANI', status: 'INACTIVE' } }),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.land.count(),
    prisma.product.count(),
    prisma.productionBatch.count({ where: { status: 'BERJALAN' } }),
    prisma.productionBatch.count({ where: { status: 'PANEN' } }),
    prisma.productionBatch.count({ where: { status: 'SELESAI' } }),
    prisma.qrCode.count({ where: { status: 'ACTIVE' } }),
    prisma.qrCode.count({ where: { status: 'INACTIVE' } }),
    prisma.scanLog.count(),
    prisma.user.findMany({
      where: { role: 'PETANI', status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        farmerGroup: true,
        createdAt: true,
      },
    }),
    prisma.scanLog.findMany({
      orderBy: { scannedAt: 'desc' },
      take: 6,
      include: {
        qrCode: {
          select: {
            qrToken: true,
            harvest: {
              select: {
                lotCode: true,
                batch: {
                  select: {
                    batchCode: true,
                    product: { select: { name: true } },
                    farmer: { select: { fullName: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: {
        admin: { select: { id: true, fullName: true, email: true } },
      },
    }),
  ]);

  return {
    stats: {
      farmers: {
        pending: farmersPending,
        active: farmersActive,
        rejected: farmersRejected,
        inactive: farmersInactive,
        total: farmersPending + farmersActive + farmersRejected + farmersInactive,
      },
      totalAdmins,
      totalLands,
      totalProducts,
      batches: {
        berjalan: batchesRunning,
        panen: batchesHarvest,
        selesai: batchesCompleted,
        total: batchesRunning + batchesHarvest + batchesCompleted,
      },
      qrCodes: {
        active: qrActive,
        inactive: qrInactive,
        total: qrActive + qrInactive,
      },
      totalScans,
    },
    recentPendingFarmers,
    recentScans,
    recentAudits,
  };
};

const listUsers = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {};

  if (query.status && ['PENDING', 'ACTIVE', 'REJECTED', 'INACTIVE'].includes(query.status)) {
    where.status = query.status;
  }
  if (query.role && ['ADMIN', 'PETANI'].includes(query.role)) {
    where.role = query.role;
  }
  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    where.OR = [
      { fullName: { contains: q } },
      { email: { contains: q } },
      { farmerGroup: { contains: q } },
      { address: { contains: q } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        farmerGroup: true,
        avatarUrl: true,
        role: true,
        status: true,
        rejectionReason: true,
        verifiedAt: true,
        createdAt: true,
        _count: {
          select: {
            lands: true,
            products: true,
            batches: true,
            generatedQrCodes: true,
          },
        },
      },
    }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getUserDetail = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      address: true,
      farmerGroup: true,
      avatarUrl: true,
      role: true,
      status: true,
      rejectionReason: true,
      verifiedAt: true,
      createdAt: true,
      verifiedBy: { select: { id: true, fullName: true, email: true } },
      _count: {
        select: {
          lands: true,
          products: true,
          batches: true,
          generatedQrCodes: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  return user;
};

const createAdminUser = async (adminId, data, ipAddress) => {
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new AppError('Email tersebut sudah terdaftar di sistem.', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const created = await prisma.$transaction(async (tx) => {
    const newAdmin = await tx.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        passwordHash,
        phone: data.phone,
        address: data.address,
        role: 'ADMIN',
        status: 'ACTIVE',
        verifiedAt: new Date(),
        verifiedById: adminId,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    await recordAuditLog(tx, {
      adminId,
      action: 'CREATE_ADMIN',
      targetType: 'USER',
      targetId: newAdmin.id,
      reason: 'Penambahan akun Administrator baru',
      metadata: { email: newAdmin.email, fullName: newAdmin.fullName },
      ipAddress,
    });

    return newAdmin;
  });

  return created;
};

const verifyFarmer = async (adminId, targetUserId, { decision, reason }, ipAddress) => {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
  });

  if (!target) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  if (target.role !== 'PETANI') {
    throw new AppError('Hanya pendaftaran Petani yang dapat diverifikasi.', 400, 'NOT_A_FARMER');
  }

  const newStatus = decision === 'APPROVE' ? 'ACTIVE' : 'REJECTED';
  const action = decision === 'APPROVE' ? 'APPROVE_FARMER' : 'REJECT_FARMER';

  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: targetUserId },
      data: {
        status: newStatus,
        rejectionReason: decision === 'REJECT' ? reason.trim() : null,
        verifiedAt: new Date(),
        verifiedById: adminId,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        farmerGroup: true,
        role: true,
        status: true,
        rejectionReason: true,
        verifiedAt: true,
      },
    });

    await recordAuditLog(tx, {
      adminId,
      action,
      targetType: 'USER',
      targetId: targetUserId,
      reason: reason ? reason.trim() : 'Pendaftaran Petani disetujui',
      metadata: {
        email: target.email,
        fullName: target.fullName,
        previousStatus: target.status,
        newStatus,
      },
      ipAddress,
    });

    return user;
  });

  const mailStatus = await sendVerificationNotification({
    to: updated.email,
    fullName: updated.fullName,
    decision,
    reason,
  });

  return {
    user: updated,
    mailFallback: mailStatus.devFallback,
  };
};

const updateUserStatus = async (adminId, targetUserId, { status, reason }, ipAddress) => {
  if (adminId === targetUserId && status === 'INACTIVE') {
    throw new AppError(
      'Anda tidak dapat menonaktifkan akun Administrator Anda sendiri.',
      400,
      'CANNOT_DEACTIVATE_SELF'
    );
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
  });

  if (!target) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  const action = status === 'ACTIVE' ? 'ACTIVATE_USER' : 'DEACTIVATE_USER';

  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: targetUserId },
      data: {
        status,
        ...(status === 'ACTIVE' ? { rejectionReason: null, verifiedAt: target.verifiedAt || new Date(), verifiedById: adminId } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        rejectionReason: true,
      },
    });

    await recordAuditLog(tx, {
      adminId,
      action,
      targetType: 'USER',
      targetId: targetUserId,
      reason,
      metadata: {
        email: target.email,
        fullName: target.fullName,
        previousStatus: target.status,
        newStatus: status,
      },
      ipAddress,
    });

    return user;
  });

  return updated;
};

const adminResetUserPassword = async (adminId, targetUserId, { newPassword }, ipAddress) => {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
  });

  if (!target) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  const generatedPassword =
    newPassword && newPassword.trim().length >= 8
      ? newPassword.trim()
      : `Agri-${crypto.randomBytes(3).toString('hex').toUpperCase()}!9`;

  const passwordHash = await bcrypt.hash(generatedPassword, 10);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: targetUserId },
      data: { passwordHash },
    });

    await recordAuditLog(tx, {
      adminId,
      action: 'RESET_USER_PASSWORD',
      targetType: 'USER',
      targetId: targetUserId,
      reason: 'Reset password pengguna oleh Administrator',
      metadata: {
        email: target.email,
        fullName: target.fullName,
      },
      ipAddress,
    });
  });

  const mailResult = await sendAdminPasswordResetNotification({
    to: target.email,
    fullName: target.fullName,
    temporaryPassword: generatedPassword,
  });

  return {
    email: target.email,
    temporaryPassword: generatedPassword,
    devFallback: mailResult.devFallback,
  };
};

const listAllQrCodes = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {};

  if (query.status && ['ACTIVE', 'INACTIVE'].includes(query.status)) {
    where.status = query.status;
  }

  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    where.OR = [
      { qrToken: { contains: q } },
      { harvest: { lotCode: { contains: q } } },
      { harvest: { batch: { batchCode: { contains: q } } } },
      { harvest: { batch: { product: { name: { contains: q } } } } },
      { generatedBy: { fullName: { contains: q } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.qrCode.count({ where }),
    prisma.qrCode.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        generatedBy: { select: { id: true, fullName: true, email: true, farmerGroup: true } },
        moderatedBy: { select: { id: true, fullName: true } },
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
                product: { select: { name: true, variety: true, category: true } },
                land: { select: { name: true, address: true } },
              },
            },
          },
        },
        _count: {
          select: { scanLogs: true },
        },
      },
    }),
  ]);

  const enrichedItems = await Promise.all(
    items.map(async (qr) => ({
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

  return {
    items: enrichedItems,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const moderateQrCodeStatus = async (adminId, qrId, { status, reason }, ipAddress) => {
  const existing = await prisma.qrCode.findUnique({
    where: { id: qrId },
    include: {
      harvest: {
        select: {
          lotCode: true,
          batch: { select: { batchCode: true, product: { select: { name: true } } } },
        },
      },
    },
  });

  if (!existing) {
    throw new AppError('QR Code tidak ditemukan.', 404, 'QR_NOT_FOUND');
  }

  const action = status === 'ACTIVE' ? 'ACTIVATE_QR' : 'DEACTIVATE_QR';

  const updated = await prisma.$transaction(async (tx) => {
    const qr = await tx.qrCode.update({
      where: { id: qrId },
      data: {
        status,
        statusReason: reason.trim(),
        moderatedById: adminId,
        moderatedAt: new Date(),
      },
    });

    await recordAuditLog(tx, {
      adminId,
      action,
      targetType: 'QR_CODE',
      targetId: qrId,
      reason: reason.trim(),
      metadata: {
        qrToken: existing.qrToken,
        lotCode: existing.harvest.lotCode,
        batchCode: existing.harvest.batch.batchCode,
        productName: existing.harvest.batch.product.name,
        previousStatus: existing.status,
        newStatus: status,
      },
      ipAddress,
    });

    return qr;
  });

  return updated;
};

const listAllLandsReadOnly = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {};

  if (query.status && ['ACTIVE', 'INACTIVE'].includes(query.status)) {
    where.status = query.status;
  }
  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    where.OR = [
      { name: { contains: q } },
      { address: { contains: q } },
      { farmer: { fullName: { contains: q } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.land.count({ where }),
    prisma.land.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: { select: { id: true, fullName: true, email: true, farmerGroup: true } },
        _count: { select: { batches: true } },
      },
    }),
  ]);

  return {
    items: items.map((l) => ({
      ...l,
      latitude: Number(l.latitude),
      longitude: Number(l.longitude),
      area: Number(l.area),
    })),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const listAllBatchesReadOnly = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {};

  if (query.status && ['BERJALAN', 'PANEN', 'SELESAI'].includes(query.status)) {
    where.status = query.status;
  }
  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    where.OR = [
      { batchCode: { contains: q } },
      { product: { name: { contains: q } } },
      { farmer: { fullName: { contains: q } } },
      { land: { name: { contains: q } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.productionBatch.count({ where }),
    prisma.productionBatch.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: { select: { id: true, fullName: true, farmerGroup: true } },
        product: { select: { id: true, name: true, category: true, variety: true, unit: true } },
        land: { select: { id: true, name: true, address: true } },
        _count: { select: { processes: true, harvests: true } },
      },
    }),
  ]);

  return {
    items: items.map((b) => ({
      ...b,
      plantingDate: toDateString(b.plantingDate),
    })),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getBatchDetailReadOnly = async (batchId) => {
  const batch = await prisma.productionBatch.findUnique({
    where: { id: batchId },
    include: {
      farmer: { select: { id: true, fullName: true, email: true, farmerGroup: true } },
      product: true,
      land: true,
      processes: { orderBy: [{ activityDate: 'asc' }, { id: 'asc' }] },
      harvests: {
        orderBy: [{ harvestDate: 'asc' }, { id: 'asc' }],
        include: { qrCode: true },
      },
    },
  });

  if (!batch) {
    throw new AppError('Data batch tidak ditemukan.', 404, 'BATCH_NOT_FOUND');
  }

  return {
    ...batch,
    plantingDate: toDateString(batch.plantingDate),
    land: {
      ...batch.land,
      latitude: Number(batch.land.latitude),
      longitude: Number(batch.land.longitude),
      area: Number(batch.land.area),
    },
    processes: batch.processes.map((p) => ({
      ...p,
      activityDate: toDateString(p.activityDate),
    })),
    harvests: batch.harvests.map((h) => ({
      ...h,
      harvestDate: toDateString(h.harvestDate),
      quantity: Number(h.quantity),
    })),
  };
};

const listScanLogs = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {};

  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    where.OR = [
      { ipAddress: { contains: q } },
      { qrCode: { qrToken: { contains: q } } },
      { qrCode: { harvest: { lotCode: { contains: q } } } },
      { qrCode: { harvest: { batch: { product: { name: { contains: q } } } } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.scanLog.count({ where }),
    prisma.scanLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { scannedAt: 'desc' },
      include: {
        qrCode: {
          select: {
            id: true,
            qrToken: true,
            status: true,
            harvest: {
              select: {
                lotCode: true,
                batch: {
                  select: {
                    batchCode: true,
                    product: { select: { name: true, variety: true } },
                    farmer: { select: { fullName: true, farmerGroup: true } },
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
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const listAuditLogs = async (query = {}) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {};

  if (query.action && query.action.trim()) {
    where.action = query.action.trim();
  }

  if (query.search && query.search.trim()) {
    const q = query.search.trim();
    where.OR = [
      { action: { contains: q } },
      { reason: { contains: q } },
      { admin: { fullName: { contains: q } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        admin: { select: { id: true, fullName: true, email: true } },
      },
    }),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

module.exports = {
  getAdminDashboard,
  listUsers,
  getUserDetail,
  createAdminUser,
  verifyFarmer,
  updateUserStatus,
  adminResetUserPassword,
  listAllQrCodes,
  moderateQrCodeStatus,
  listAllLandsReadOnly,
  listAllBatchesReadOnly,
  getBatchDetailReadOnly,
  listScanLogs,
  listAuditLogs,
};
