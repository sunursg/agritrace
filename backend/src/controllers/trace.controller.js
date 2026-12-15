const traceService = require('../services/trace.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || null;
};

const traceProduct = asyncHandler(async (req, res) => {
  const ipAddress = getClientIp(req);
  const userAgent = req.headers['user-agent'] || null;

  const data = await traceService.traceProductByCode(req.params.code, {
    ipAddress,
    userAgent,
  });

  return sendSuccess(res, {
    message: 'Data ketertelusuran produk berhasil diverifikasi.',
    data,
  });
});

module.exports = {
  traceProduct,
};
