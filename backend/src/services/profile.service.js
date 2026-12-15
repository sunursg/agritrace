const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { deleteUploadedFile } = require('../utils/file.util');

const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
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
      updatedAt: true,
      _count: {
        select: {
          lands: true,
          products: true,
          batches: true,
          generatedQrCodes: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError('Profil pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  return user;
};

const updateProfile = async (userId, { fullName, phone, address, farmerGroup }, newAvatarUrl) => {
  const existing = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!existing) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  const dataToUpdate = {
    fullName,
    phone,
    address,
    farmerGroup: existing.role === 'PETANI' ? farmerGroup || null : existing.farmerGroup,
  };

  if (newAvatarUrl) {
    dataToUpdate.avatarUrl = newAvatarUrl;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: dataToUpdate,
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
      updatedAt: true,
    },
  });

  if (newAvatarUrl && existing.avatarUrl) {
    deleteUploadedFile(existing.avatarUrl);
  }

  return updated;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('Pengguna tidak ditemukan.', 404, 'USER_NOT_FOUND');
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    throw new AppError('Password lama yang Anda masukkan salah.', 400, 'WRONG_CURRENT_PASSWORD');
  }

  if (currentPassword === newPassword) {
    throw new AppError(
      'Password baru tidak boleh sama dengan password lama.',
      400,
      'SAME_PASSWORD'
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return true;
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
