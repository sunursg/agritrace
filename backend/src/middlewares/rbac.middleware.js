const AppError = require('../utils/AppError');

const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Silakan login terlebih dahulu.', 401, 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          'Anda tidak memiliki hak akses untuk fitur ini.',
          403,
          'FORBIDDEN_ROLE'
        )
      );
    }

    next();
  };
};

const requireVerifiedFarmer = (req, res, next) => {
  if (!req.user || req.user.role !== 'PETANI') {
    return next(
      new AppError('Hanya akun Petani yang dapat mengakses fitur ini.', 403, 'FORBIDDEN_ROLE')
    );
  }

  if (req.user.status === 'PENDING') {
    return next(
      new AppError(
        'Akun Anda masih berstatus Menunggu Verifikasi Admin. Fitur operasional belum dapat digunakan.',
        403,
        'FARMER_PENDING'
      )
    );
  }

  if (req.user.status === 'REJECTED') {
    return next(
      new AppError(
        'Pendaftaran akun Petani Anda ditolak oleh Admin. Silakan periksa alasan penolakan pada halaman Profil & Status.',
        403,
        'FARMER_REJECTED'
      )
    );
  }

  if (req.user.status !== 'ACTIVE') {
    return next(
      new AppError('Akun Petani Anda tidak aktif.', 403, 'FARMER_NOT_ACTIVE')
    );
  }

  next();
};

module.exports = {
  authorizeRole,
  requireVerifiedFarmer,
};
