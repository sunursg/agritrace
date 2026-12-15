const express = require('express');
const authRoutes = require('./auth.routes');
const profileRoutes = require('./profile.routes');
const farmerRoutes = require('./farmer.routes');
const landRoutes = require('./land.routes');
const productRoutes = require('./product.routes');
const batchRoutes = require('./batch.routes');
const processRoutes = require('./process.routes');
const harvestRoutes = require('./harvest.routes');
const qrRoutes = require('./qr.routes');
const traceRoutes = require('./trace.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AgriTrace API berjalan normal.',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/farmer', farmerRoutes);
router.use('/lands', landRoutes);
router.use('/products', productRoutes);
router.use('/batches', batchRoutes);
router.use('/processes', processRoutes);
router.use('/harvests', harvestRoutes);
router.use('/qr-codes', qrRoutes);
router.use('/trace', traceRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
