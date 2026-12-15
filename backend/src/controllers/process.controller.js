const processService = require('../services/process.service');
const { getUploadedUrl } = require('../middlewares/upload.middleware');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const createProcess = asyncHandler(async (req, res) => {
  const photoUrl = getUploadedUrl(req);
  const created = await processService.createProcess(
    req.user.id,
    Number(req.params.batchId),
    req.body,
    photoUrl
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Catatan proses produksi berhasil ditambahkan.',
    data: created,
  });
});

const updateProcess = asyncHandler(async (req, res) => {
  const photoUrl = getUploadedUrl(req);
  const updated = await processService.updateProcess(
    req.user.id,
    Number(req.params.id),
    req.body,
    photoUrl
  );
  return sendSuccess(res, {
    message: 'Catatan proses produksi berhasil diperbarui.',
    data: updated,
  });
});

const deleteProcess = asyncHandler(async (req, res) => {
  await processService.deleteProcess(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Catatan proses produksi berhasil dihapus.',
  });
});

module.exports = {
  createProcess,
  updateProcess,
  deleteProcess,
};
