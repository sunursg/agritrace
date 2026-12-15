const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');
const { UPLOADS_ROOT, ensureUploadDirs } = require('../utils/file.util');

ensureUploadDirs();

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const createUploader = (subfolder) => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const dest = path.join(UPLOADS_ROOT, subfolder);
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
      req.uploadedSubfolder = subfolder;
      cb(null, uniqueName);
    },
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mimeOk = ALLOWED_MIME_TYPES.includes(file.mimetype);
    const extOk = ALLOWED_EXTENSIONS.includes(ext);

    if (!mimeOk || !extOk) {
      return cb(
        new AppError(
          'Format gambar tidak didukung. Hanya menerima file JPG, JPEG, PNG, atau WEBP.',
          400,
          'INVALID_FILE_TYPE'
        ),
        false
      );
    }

    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: MAX_FILE_SIZE,
    },
  });
};

const getUploadedUrl = (req) => {
  if (!req.file) return null;
  const folder = req.uploadedSubfolder || '';
  return `/uploads/${folder}/${req.file.filename}`.replace(/\/+/g, '/');
};

module.exports = {
  uploadAvatar: createUploader('avatars'),
  uploadLandPhoto: createUploader('lands'),
  uploadProductPhoto: createUploader('products'),
  uploadProcessPhoto: createUploader('processes'),
  getUploadedUrl,
};
