const landService = require('../services/land.service');
const { getUploadedUrl } = require('../middlewares/upload.middleware');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const listLands = asyncHandler(async (req, res) => {
  const lands = await landService.listLands(req.user.id, req.query);
  return sendSuccess(res, {
    message: 'Daftar lahan berhasil dimuat.',
    data: lands,
  });
});

const getLandById = asyncHandler(async (req, res) => {
  const land = await landService.getLandById(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Detail lahan berhasil dimuat.',
    data: land,
  });
});

const createLand = asyncHandler(async (req, res) => {
  const photoUrl = getUploadedUrl(req);
  const created = await landService.createLand(req.user.id, req.body, photoUrl);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Data lahan berhasil ditambahkan.',
    data: created,
  });
});

const updateLand = asyncHandler(async (req, res) => {
  const photoUrl = getUploadedUrl(req);
  const updated = await landService.updateLand(
    req.user.id,
    Number(req.params.id),
    req.body,
    photoUrl
  );
  return sendSuccess(res, {
    message: 'Data lahan berhasil diperbarui.',
    data: updated,
  });
});

const updateLandStatus = asyncHandler(async (req, res) => {
  const updated = await landService.updateLandStatus(
    req.user.id,
    Number(req.params.id),
    req.body.status
  );
  const label = req.body.status === 'ACTIVE' ? 'diaktifkan kembali' : 'dinonaktifkan';
  return sendSuccess(res, {
    message: `Lahan berhasil ${label}.`,
    data: updated,
  });
});

const deleteLand = asyncHandler(async (req, res) => {
  await landService.deleteLand(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Data lahan berhasil dihapus.',
  });
});

module.exports = {
  listLands,
  getLandById,
  createLand,
  updateLand,
  updateLandStatus,
  deleteLand,
};
