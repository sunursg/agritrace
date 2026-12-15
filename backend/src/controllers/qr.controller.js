const qrService = require('../services/qr.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const generateQr = asyncHandler(async (req, res) => {
  const qr = await qrService.generateQrForHarvest(req.user.id, Number(req.params.harvestId));
  return sendSuccess(res, {
    statusCode: 201,
    message:
      'QR Code berhasil diterbitkan! Data induk batch, riwayat proses produksi, dan lot panen ini kini telah dikunci permanen.',
    data: qr,
  });
});

const listMyQrCodes = asyncHandler(async (req, res) => {
  const list = await qrService.listFarmerQrCodes(req.user.id, req.query);
  return sendSuccess(res, {
    message: 'Daftar QR Code berhasil dimuat.',
    data: list,
  });
});

const getMyQrDetail = asyncHandler(async (req, res) => {
  const detail = await qrService.getFarmerQrDetail(req.user.id, Number(req.params.id));
  return sendSuccess(res, {
    message: 'Detail QR Code berhasil dimuat.',
    data: detail,
  });
});

const downloadQr = asyncHandler(async (req, res) => {
  const format = req.query.format || 'png';
  const payload = await qrService.getQrDownloadPayload(req.user, Number(req.params.id), format);

  res.setHeader('Content-Type', payload.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${payload.filename}"`);
  return res.status(200).send(payload.content);
});

module.exports = {
  generateQr,
  listMyQrCodes,
  getMyQrDetail,
  downloadQr,
};
