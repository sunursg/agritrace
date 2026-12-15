const { z } = require('zod');

const updateProfileSchema = {
  body: z.object({
    fullName: z
      .string({ required_error: 'Nama lengkap wajib diisi.' })
      .trim()
      .min(3, 'Nama lengkap minimal 3 karakter.')
      .max(150),
    phone: z
      .string({ required_error: 'Nomor HP wajib diisi.' })
      .trim()
      .min(8, 'Nomor HP minimal 8 digit.')
      .max(30)
      .regex(/^[0-9+\-\s()]+$/, 'Nomor HP tidak valid.'),
    address: z
      .string({ required_error: 'Alamat/desa wajib diisi.' })
      .trim()
      .min(5, 'Alamat/desa minimal 5 karakter.'),
    farmerGroup: z
      .string()
      .trim()
      .max(150)
      .optional()
      .or(z.literal('')),
  }),
};

const changePasswordSchema = {
  body: z.object({
    currentPassword: z
      .string({ required_error: 'Password lama wajib diisi.' })
      .min(1, 'Password lama wajib diisi.'),
    newPassword: z
      .string({ required_error: 'Password baru wajib diisi.' })
      .min(8, 'Password baru minimal 8 karakter.')
      .max(100),
  }),
};

module.exports = {
  updateProfileSchema,
  changePasswordSchema,
};
