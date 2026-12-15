const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { deleteUploadedFile } = require('../utils/file.util');

const serializeProduct = (product) => {
  if (!product) return null;
  const batches = product.batches || [];
  const hasLockedBatch = batches.some((b) => b.isLocked);
  const totalBatches = product._count?.batches ?? batches.length;
  const { batches: _omitted, ...rest } = product;
  return {
    ...rest,
    totalBatches,
    hasLockedBatch,
    canDelete: totalBatches === 0,
  };
};

const listProducts = async (farmerId, { category, search } = {}) => {
  const where = { farmerId };
  if (category && category.trim()) {
    where.category = category.trim();
  }
  if (search && search.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q } },
      { variety: { contains: q } },
      { category: { contains: q } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      batches: { select: { id: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  return products.map(serializeProduct);
};

const getProductById = async (farmerId, productId) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      batches: { select: { id: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  if (!product || product.farmerId !== farmerId) {
    throw new AppError(
      'Data produk tidak ditemukan atau bukan milik Anda.',
      404,
      'PRODUCT_NOT_FOUND'
    );
  }

  return serializeProduct(product);
};

const createProduct = async (farmerId, data, photoUrl) => {
  const created = await prisma.product.create({
    data: {
      farmerId,
      name: data.name,
      category: data.category,
      variety: data.variety,
      unit: data.unit,
      description: data.description || null,
      photoUrl: photoUrl || null,
    },
    include: {
      batches: { select: { id: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  return serializeProduct(created);
};

const updateProduct = async (farmerId, productId, data, newPhotoUrl) => {
  const existing = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      batches: { select: { id: true, isLocked: true } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError(
      'Data produk tidak ditemukan atau bukan milik Anda.',
      404,
      'PRODUCT_NOT_FOUND'
    );
  }

  const hasLockedBatch = existing.batches.some((b) => b.isLocked);
  if (
    hasLockedBatch &&
    (existing.name !== data.name ||
      existing.variety !== data.variety ||
      existing.category !== data.category)
  ) {
    throw new AppError(
      'Nama, kategori, dan varietas komoditas tidak dapat diubah karena sudah tercantum pada QR Code yang telah diterbitkan. Anda masih dapat memperbarui deskripsi dan foto.',
      423,
      'PRODUCT_IDENTITY_LOCKED'
    );
  }

  const updateData = {
    name: data.name,
    category: data.category,
    variety: data.variety,
    unit: data.unit,
    description: data.description || null,
  };

  if (newPhotoUrl) {
    updateData.photoUrl = newPhotoUrl;
  }

  const updated = await prisma.product.update({
    where: { id: productId },
    data: updateData,
    include: {
      batches: { select: { id: true, isLocked: true } },
      _count: { select: { batches: true } },
    },
  });

  if (newPhotoUrl && existing.photoUrl) {
    deleteUploadedFile(existing.photoUrl);
  }

  return serializeProduct(updated);
};

const deleteProduct = async (farmerId, productId) => {
  const existing = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      _count: { select: { batches: true } },
    },
  });

  if (!existing || existing.farmerId !== farmerId) {
    throw new AppError(
      'Data produk tidak ditemukan atau bukan milik Anda.',
      404,
      'PRODUCT_NOT_FOUND'
    );
  }

  if (existing._count.batches > 0) {
    throw new AppError(
      'Produk yang sudah pernah dipakai oleh batch produksi tidak dapat dihapus permanen.',
      409,
      'PRODUCT_HAS_BATCH_HISTORY'
    );
  }

  await prisma.product.delete({
    where: { id: productId },
  });

  if (existing.photoUrl) {
    deleteUploadedFile(existing.photoUrl);
  }

  return true;
};

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
