const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole } = require('../middlewares/rbac.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  idParamSchema,
  createAdminSchema,
  verifyFarmerSchema,
  updateUserStatusSchema,
  adminResetPasswordSchema,
  moderateQrSchema,
} = require('../validators/admin.validator');

const router = express.Router();

router.use(authenticate, authorizeRole('ADMIN'));

router.get('/dashboard', adminController.getDashboard);

// Manajemen Pengguna & Verifikasi Petani
router.get('/users', adminController.listUsers);
router.get('/users/:id', validate({ params: idParamSchema }), adminController.getUserDetail);
router.post('/users', validate(createAdminSchema), adminController.createAdmin);
router.patch('/users/:id/verify', validate(verifyFarmerSchema), adminController.verifyFarmer);
router.patch('/users/:id/status', validate(updateUserStatusSchema), adminController.updateUserStatus);
router.post(
  '/users/:id/reset-password',
  validate(adminResetPasswordSchema),
  adminController.resetUserPassword
);

// Manajemen & Moderasi QR Code
router.get('/qr-codes', adminController.listQrCodes);
router.patch('/qr-codes/:id/status', validate(moderateQrSchema), adminController.moderateQrStatus);

// Read-only Seluruh Data Sistem & Log
router.get('/lands', adminController.listAllLands);
router.get('/batches', adminController.listAllBatches);
router.get('/batches/:id', validate({ params: idParamSchema }), adminController.getBatchDetail);
router.get('/scan-logs', adminController.listScanLogs);
router.get('/audit-logs', adminController.listAuditLogs);

module.exports = router;
