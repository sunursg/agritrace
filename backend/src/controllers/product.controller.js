const productService = require('../services/product.service');
const { getUploadedUrl } = require('../middlewares/upload.middleware');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const listProducts = asyncHandler(async (req, res) => {
  const products = await productService.listProducts(req.user.id, req.query);
  return sendSuccess(res, {
    message: 'Daftar produk berhasil dimuat.',
    data: products,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Detail produk berhasil dimuat.',
    data: product,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const photoUrl = getUploadedUrl(req);
  const created = await productService.createProduct(req.user.id, req.body, photoUrl);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Data produk berhasil ditambahkan.',
    data: created,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const photoUrl = getUploadedUrl(req);
  const updated = await productService.updateProduct(
    req.user.id,
    Number(req.params.id),
    req.body,
    photoUrl
  );
  return sendSuccess(res, {
    message: 'Data produk berhasil diperbarui.',
    data: updated,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Data produk berhasil dihapus.',
  });
});

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
