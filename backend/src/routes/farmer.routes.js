const express = require('express');
const farmerDashboardController = require('../controllers/farmerDashboard.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRole, requireVerifiedFarmer } = require('../middlewares/rbac.middleware');

const router = express.Router();

router.use(authenticate, authorizeRole('PETANI'), requireVerifiedFarmer);

router.get('/dashboard', farmerDashboardController.getDashboard);

module.exports = router;
