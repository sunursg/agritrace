const express = require('express');
const productController = require('../controllers/product.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');
const { uploadProductPhoto } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  idParamSchema,
  createProductSchema,
  updateProductSchema,
} = require('../validators/product.validator');

const router = express.Router();

router.use(authenticate, authorizeRole('PETANI'), requireVerifiedFarmer);

router.get('/', productController.listProducts);
router.get('/:id', validate({ params: idParamSchema }), productController.getProductById);
router.post(
  '/',
  uploadProductPhoto.single('photo'),
  validate(createProductSchema),
  productController.createProduct
);
router.put(
  '/:id',
  uploadProductPhoto.single('photo'),
  validate(updateProductSchema),
  productController.updateProduct
);
router.delete('/:id', validate({ params: idParamSchema }), productController.deleteProduct);

module.exports = router;
