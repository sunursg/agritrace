const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const apiRoutes = require('./routes');
const { UPLOADS_ROOT, ensureUploadDirs } = require('./utils/file.util');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

ensureUploadDirs();

const app = express();

app.use(
  cors({
    origin: [env.frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    exposedHeaders: ['Content-Disposition'],
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static route untuk gambar yang diunggah
app.use('/uploads', express.static(UPLOADS_ROOT));

// Seluruh endpoint REST API berada di bawah /api
app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
