const authService = require('../services/auth.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerFarmer(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message:
      'Pendaftaran berhasil! Akun Anda berstatus Menunggu Verifikasi Admin. Silakan login untuk memantau status verifikasi.',
    data: user,
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Login berhasil.',
    data: result,
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Data pengguna berhasil dimuat.',
    data: user,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: result.message,
    data: {
      devFallback: result.devFallback,
      devResetUrl: result.devResetUrl,
    },
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Password Anda berhasil diperbarui. Silakan login menggunakan password baru.',
  });
});

module.exports = {
  register,
  login,
  me,
  forgotPassword,
  resetPassword,
};
