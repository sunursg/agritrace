const profileService = require('../services/profile.service');
const { getUploadedUrl } = require('../middlewares/upload.middleware');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const getProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getProfile(req.user.id);
  return sendSuccess(res, {
    message: 'Profil pengguna berhasil dimuat.',
    data: profile,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const avatarUrl = getUploadedUrl(req);
  const updated = await profileService.updateProfile(req.user.id, req.body, avatarUrl);
  return sendSuccess(res, {
    message: 'Profil berhasil diperbarui.',
    data: updated,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  await profileService.changePassword(req.user.id, req.body);
  return sendSuccess(res, {
    message: 'Password berhasil diperbarui.',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
