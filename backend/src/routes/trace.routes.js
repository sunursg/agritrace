const express = require('express');
const traceController = require('../controllers/trace.controller');

const router = express.Router();

router.get('/:code', traceController.traceProduct);

module.exports = router;
