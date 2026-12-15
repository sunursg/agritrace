const express = require('express');
const processController = require('../controllers/process.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');
const { uploadProcessPhoto } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { idParamSchema, updateProcessSchema } = require('../validators/process.validator');

const router = express.Router();

router.use(authenticate, authorizeRole('PETANI'), requireVerifiedFarmer);

router.put(
  '/:id',
  uploadProcessPhoto.single('photo'),
  validate(updateProcessSchema),
  processController.updateProcess
);
router.delete('/:id', validate({ params: idParamSchema }), processController.deleteProcess);

module.exports = router;
