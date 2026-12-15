const express = require('express');
const landController = require('../controllers/land.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');
const { uploadLandPhoto } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  idParamSchema,
  createLandSchema,
  updateLandSchema,
  updateLandStatusSchema,
} = require('../validators/land.validator');

const router = express.Router();

router.use(authenticate, authorizeRole('PETANI'), requireVerifiedFarmer);

router.get('/', landController.listLands);
router.get('/:id', validate({ params: idParamSchema }), landController.getLandById);
router.post(
  '/',
  uploadLandPhoto.single('photo'),
  validate(createLandSchema),
  landController.createLand
);
router.put(
  '/:id',
  uploadLandPhoto.single('photo'),
  validate(updateLandSchema),
  landController.updateLand
);
router.patch('/:id/status', validate(updateLandStatusSchema), landController.updateLandStatus);
router.delete('/:id', validate({ params: idParamSchema }), landController.deleteLand);

module.exports = router;
