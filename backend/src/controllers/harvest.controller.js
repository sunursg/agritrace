const harvestService = require('../services/harvest.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const createHarvest = asyncHandler(async (req, res) => {
  const created = await harvestService.createHarvest(
    req.user.id,
    Number(req.params.batchId),
    req.body
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: `Data panen (${created.lotCode}) berhasil dicatat.`,
    data: created,
  });
});

const updateHarvest = asyncHandler(async (req, res) => {
  const updated = await harvestService.updateHarvest(
    req.user.id,
    Number(req.params.id),
    req.body
  );
  return sendSuccess(res, {
    message: 'Data panen berhasil diperbarui.',
    data: updated,
  });
});

const deleteHarvest = asyncHandler(async (req, res) => {
  await harvestService.deleteHarvest(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Data panen berhasil dihapus.',
  });
});

module.exports = {
  createHarvest,
  updateHarvest,
  deleteHarvest,
};
