const express = require('express');
const qrController = require('../controllers/qr.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { qrIdParamSchema, downloadQrSchema } = require('../validators/qr.validator');

const router = express.Router();

router.use(authenticate);

// Unduhan PNG / SVG diizinkan untuk Petani Aktif (milik sendiri) maupun Admin
router.get(
  '/:id/download',
  authorizeRole('PETANI', 'ADMIN'),
  (req, res, next) => {
    if (req.user.role === 'PETANI') {
      return requireVerifiedFarmer(req, res, next);
    }
    return next();
  },
  validate(downloadQrSchema),
  qrController.downloadQr
);

router.get('/', authorizeRole('PETANI'), requireVerifiedFarmer, qrController.listMyQrCodes);
router.get(
  '/:id',
  authorizeRole('PETANI'),
  requireVerifiedFarmer,
  validate(qrIdParamSchema),
  qrController.getMyQrDetail
);

module.exports = router;
