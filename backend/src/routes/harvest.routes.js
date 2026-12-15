const express = require('express');
const harvestController = require('../controllers/harvest.controller');
const qrController = require('../controllers/qr.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { idParamSchema, updateHarvestSchema } = require('../validators/harvest.validator');
const { harvestIdParamSchema } = require('../validators/qr.validator');

const router = express.Router();

router.use(authenticate, authorizeRole('PETANI'), requireVerifiedFarmer);

router.put('/:id', validate(updateHarvestSchema), harvestController.updateHarvest);
router.delete('/:id', validate({ params: idParamSchema }), harvestController.deleteHarvest);

// Terbitkan QR Code untuk lot panen ini
router.post('/:harvestId/qr', validate(harvestIdParamSchema), qrController.generateQr);

module.exports = router;
