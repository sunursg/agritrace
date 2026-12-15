const adminService = require('../services/admin.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || null;
};

const getDashboard = asyncHandler(async (req, res) => {
  const data = await adminService.getAdminDashboard();
  return sendSuccess(res, {
    message: 'Dashboard Admin berhasil dimuat.',
    data,
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.query);
  return sendSuccess(res, {
    message: 'Daftar pengguna berhasil dimuat.',
    data: result.items,
    meta: result.meta,
  });
});

const getUserDetail = asyncHandler(async (req, res) => {
  const user = await adminService.getUserDetail(Number(req.params.id));
  return sendSuccess(res, {
    message: 'Detail pengguna berhasil dimuat.',
    data: user,
  });
});

const createAdmin = asyncHandler(async (req, res) => {
  const created = await adminService.createAdminUser(req.user.id, req.body, getClientIp(req));
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Akun Administrator baru berhasil dibuat.',
    data: created,
  });
});

const verifyFarmer = asyncHandler(async (req, res) => {
  const result = await adminService.verifyFarmer(
    req.user.id,
    Number(req.params.id),
    req.body,
    getClientIp(req)
  );
  const label = req.body.decision === 'APPROVE' ? 'disetujui' : 'ditolak';
  return sendSuccess(res, {
    message: `Pendaftaran Petani berhasil ${label}.`,
    data: result,
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const updated = await adminService.updateUserStatus(
    req.user.id,
    Number(req.params.id),
    req.body,
    getClientIp(req)
  );
  const label = req.body.status === 'ACTIVE' ? 'diaktifkan' : 'dinonaktifkan';
  return sendSuccess(res, {
    message: `Akun pengguna berhasil ${label}.`,
    data: updated,
  });
});

const resetUserPassword = asyncHandler(async (req, res) => {
  const result = await adminService.adminResetUserPassword(
    req.user.id,
    Number(req.params.id),
    req.body,
    getClientIp(req)
  );
  return sendSuccess(res, {
    message: 'Password pengguna berhasil direset.',
    data: result,
  });
});

const listQrCodes = asyncHandler(async (req, res) => {
  const result = await adminService.listAllQrCodes(req.query);
  return sendSuccess(res, {
    message: 'Daftar seluruh QR Code berhasil dimuat.',
    data: result.items,
    meta: result.meta,
  });
});

const moderateQrStatus = asyncHandler(async (req, res) => {
  const updated = await adminService.moderateQrCodeStatus(
    req.user.id,
    Number(req.params.id),
    req.body,
    getClientIp(req)
  );
  const label = req.body.status === 'ACTIVE' ? 'diaktifkan kembali' : 'dinonaktifkan';
  return sendSuccess(res, {
    message: `QR Code berhasil ${label}.`,
    data: updated,
  });
});

const listAllLands = asyncHandler(async (req, res) => {
  const result = await adminService.listAllLandsReadOnly(req.query);
  return sendSuccess(res, {
    message: 'Data seluruh lahan berhasil dimuat.',
    data: result.items,
    meta: result.meta,
  });
});

const listAllBatches = asyncHandler(async (req, res) => {
  const result = await adminService.listAllBatchesReadOnly(req.query);
  return sendSuccess(res, {
    message: 'Data seluruh batch berhasil dimuat.',
    data: result.items,
    meta: result.meta,
  });
});

const getBatchDetail = asyncHandler(async (req, res) => {
  const batch = await adminService.getBatchDetailReadOnly(Number(req.params.id));
  return sendSuccess(res, {
    message: 'Detail batch berhasil dimuat.',
    data: batch,
  });
});

const listScanLogs = asyncHandler(async (req, res) => {
  const result = await adminService.listScanLogs(req.query);
  return sendSuccess(res, {
    message: 'Daftar log pemindaian publik berhasil dimuat.',
    data: result.items,
    meta: result.meta,
  });
});

const listAuditLogs = asyncHandler(async (req, res) => {
  const result = await adminService.listAuditLogs(req.query);
  return sendSuccess(res, {
    message: 'Daftar log audit Admin berhasil dimuat.',
    data: result.items,
    meta: result.meta,
  });
});

module.exports = {
  getDashboard,
  listUsers,
  getUserDetail,
  createAdmin,
  verifyFarmer,
  updateUserStatus,
  resetUserPassword,
  listQrCodes,
  moderateQrStatus,
  listAllLands,
  listAllBatches,
  getBatchDetail,
  listScanLogs,
  listAuditLogs,
};
