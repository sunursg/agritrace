const express = require('express');
const batchController = require('../controllers/batch.controller');
const processController = require('../controllers/process.controller');
const harvestController = require('../controllers/harvest.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');
const { uploadProcessPhoto } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  idParamSchema,
  createBatchSchema,
  updateBatchSchema,
} = require('../validators/batch.validator');
const { createProcessSchema } = require('../validators/process.validator');
const { createHarvestSchema } = require('../validators/harvest.validator');

const router = express.Router();

router.use(authenticate, authorizeRole('PETANI'), requireVerifiedFarmer);

router.get('/', batchController.listBatches);
router.post('/', validate(createBatchSchema), batchController.createBatch);
router.get('/:id', validate({ params: idParamSchema }), batchController.getBatchById);
router.put('/:id', validate(updateBatchSchema), batchController.updateBatch);
router.delete('/:id', validate({ params: idParamSchema }), batchController.deleteBatch);
router.patch('/:id/complete', validate({ params: idParamSchema }), batchController.completeBatch);

// Sub-resource: Tambah Proses Produksi pada Batch
router.post(
  '/:batchId/processes',
  uploadProcessPhoto.single('photo'),
  validate(createProcessSchema),
  processController.createProcess
);

// Sub-resource: Tambah Panen (Lot) pada Batch
router.post('/:batchId/harvests', validate(createHarvestSchema), harvestController.createHarvest);

module.exports = router;
