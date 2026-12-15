const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/jwt.util');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(
        'Akses ditolak. Silakan login terlebih dahulu.',
        401,
        'UNAUTHORIZED'
      );
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      throw new AppError(
        'Sesi login tidak valid atau telah kedaluwarsa. Silakan login kembali.',
        401,
        'INVALID_TOKEN'
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        farmerGroup: true,
        avatarUrl: true,
        role: true,
        status: true,
        rejectionReason: true,
        verifiedAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError(
        'Pengguna tidak ditemukan. Silakan login kembali.',
        401,
        'USER_NOT_FOUND'
      );
    }

    if (user.status === 'INACTIVE') {
      throw new AppError(
        'Akun Anda telah dinonaktifkan oleh Administrator. Hubungi pengelola untuk informasi lebih lanjut.',
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  authenticate,
};
