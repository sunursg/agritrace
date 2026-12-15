const { ZodError } = require('zod');
const multer = require('multer');
const AppError = require('../utils/AppError');
const { deleteUploadedFile } = require('../utils/file.util');
const { getUploadedUrl } = require('./upload.middleware');

const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    code: 'ROUTE_NOT_FOUND',
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
};

const errorHandler = (err, req, res, next) => {
  // Bersihkan file baru yang sempat tersimpan bila request gagal
  if (req.file) {
    const tempUrl = getUploadedUrl(req);
    if (tempUrl) {
      deleteUploadedFile(tempUrl);
    }
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: formattedErrors[0]?.message || 'Data input tidak valid.',
      errors: formattedErrors,
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        code: 'FILE_TOO_LARGE',
        message: 'Ukuran gambar maksimal adalah 2MB.',
      });
    }
    return res.status(400).json({
      success: false,
      code: 'UPLOAD_ERROR',
      message: `Gagal mengunggah gambar: ${err.message}`,
    });
  }

  // Prisma Errors
  if (err && err.code === 'P2002') {
    return res.status(409).json({
      success: false,
      code: 'DUPLICATE_DATA',
      message: 'Data dengan nilai unik tersebut sudah terdaftar di sistem.',
    });
  }

  if (err && err.code === 'P2003') {
    return res.status(409).json({
      success: false,
      code: 'REFERENTIAL_INTEGRITY_ERROR',
      message: 'Data tidak dapat dihapus karena masih digunakan pada riwayat produksi.',
    });
  }

  if (err && err.code === 'P2025') {
    return res.status(404).json({
      success: false,
      code: 'NOT_FOUND',
      message: 'Data yang diminta tidak ditemukan.',
    });
  }

  console.error('[UNHANDLED SERVER ERROR]', err);
  return res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Terjadi kesalahan pada server internal. Silakan coba beberapa saat lagi.',
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
