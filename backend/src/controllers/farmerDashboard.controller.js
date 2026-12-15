const farmerDashboardService = require('../services/farmerDashboard.service');
const { sendSuccess, asyncHandler } = require('../utils/response.util');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await farmerDashboardService.getFarmerDashboard(req.user.id);
  return sendSuccess(res, {
    message: 'Dashboard Petani berhasil dimuat.',
    data,
  });
});

module.exports = {
  getDashboard,
};
