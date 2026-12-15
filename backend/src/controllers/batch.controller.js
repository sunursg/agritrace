const batchService = require('../services/batch.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const listBatches = asyncHandler(async (req, res) => {
  const batches = await batchService.listBatches(req.user.id, req.query);
  return sendSuccess(res, {
    message: 'Daftar batch produksi berhasil dimuat.',
    data: batches,
  });
});

const getBatchById = asyncHandler(async (req, res) => {
  const batch = await batchService.getBatchById(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Detail batch produksi berhasil dimuat.',
    data: batch,
  });
});

const createBatch = asyncHandler(async (req, res) => {
  const created = await batchService.createBatch(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: `Batch produksi ${created.batchCode} berhasil dibuat.`,
    data: created,
  });
});

const updateBatch = asyncHandler(async (req, res) => {
  const updated = await batchService.updateBatch(req.user.id, Number(req.params.id), req.body);
  return sendSuccess(res, {
    message: 'Data batch produksi berhasil diperbarui.',
    data: updated,
  });
});

const deleteBatch = asyncHandler(async (req, res) => {
  await batchService.deleteBatch(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Batch produksi berhasil dihapus.',
  });
});

const completeBatch = asyncHandler(async (req, res) => {
  const updated = await batchService.completeBatch(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Status batch produksi berhasil diselesaikan.',
    data: updated,
  });
});

module.exports = {
  listBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  completeBatch,
};
