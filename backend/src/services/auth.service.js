const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt.util');
const { sendPasswordResetEmail } = require('../utils/mailer.util');

const USER_PUBLIC_SELECT = {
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
};

const registerFarmer = async ({ fullName, email, phone, address, farmerGroup, password }) => {
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    throw new AppError(
      'Email tersebut sudah terdaftar. Silakan gunakan email lain atau masuk ke akun Anda.',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      phone,
      address,
      farmerGroup: farmerGroup || null,
      role: 'PETANI',
      status: 'PENDING',
    },
    select: USER_PUBLIC_SELECT,
  });

  return user;
};

const login = async ({ email, password }) => {
  const userRecord = await prisma.user.findUnique({
    where: { email },
  });

  if (!userRecord) {
    throw new AppError('Email atau password yang Anda masukkan salah.', 401, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(password, userRecord.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Email atau password yang Anda masukkan salah.', 401, 'INVALID_CREDENTIALS');
  }

  if (userRecord.status === 'INACTIVE') {
    throw new AppError(
      'Akun Anda telah dinonaktifkan oleh Administrator. Hubungi pengelola untuk informasi lebih lanjut.',
      403,
      'ACCOUNT_INACTIVE'
    );
  }

  const token = signToken({
    id: userRecord.id,
    role: userRecord.role,
  });

  const { passwordHash, ...safeUser } = userRecord;

  return {
    token,
    user: safeUser,
  };
};

const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: USER_PUBLIC_SELECT,
  });

  if (!user) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  return user;
};

const forgotPassword = async ({ email }) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || user.status === 'INACTIVE') {
    return {
      sent: false,
      devFallback: false,
      message:
        'Jika email terdaftar pada akun aktif, tautan pengaturan ulang password telah dikirimkan.',
    };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // Berlaku 1 jam

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    fullName: user.fullName,
    resetToken: rawToken,
  });

  return {
    sent: true,
    devFallback: mailResult.devFallback,
    devResetUrl: mailResult.devFallback ? mailResult.resetUrl : undefined,
    message: mailResult.devFallback
      ? 'Mode Lokal (Dev Fallback): Tautan reset password telah dicetak ke console server.'
      : 'Tautan reset password telah dikirimkan ke alamat email Anda.',
  };
};

const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const tokenRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (
    !tokenRecord ||
    tokenRecord.usedAt !== null ||
    tokenRecord.expiresAt < new Date() ||
    tokenRecord.user.status === 'INACTIVE'
  ) {
    throw new AppError(
      'Tautan reset password tidak valid atau sudah kedaluwarsa. Silakan ajukan ulang.',
      400,
      'INVALID_RESET_TOKEN'
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: tokenRecord.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return true;
};

module.exports = {
  registerFarmer,
  login,
  getCurrentUser,
  forgotPassword,
  resetPassword,
};
