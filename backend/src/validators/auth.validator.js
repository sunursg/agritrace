const { z } = require('zod');

const registerSchema = {
  body: z.object({
    fullName: z
      .string({ required_error: 'Nama lengkap wajib diisi.' })
      .trim()
      .min(3, 'Nama lengkap minimal 3 karakter.')
      .max(150, 'Nama lengkap maksimal 150 karakter.'),
    email: z
      .string({ required_error: 'Email wajib diisi.' })
      .trim()
      .toLowerCase()
      .email('Format email tidak valid.')
      .max(150),
    phone: z
      .string({ required_error: 'Nomor HP wajib diisi.' })
      .trim()
      .min(8, 'Nomor HP minimal 8 digit.')
      .max(30, 'Nomor HP maksimal 30 karakter.')
      .regex(/^[0-9+\-\s()]+$/, 'Nomor HP hanya boleh berisi angka dan simbol telepon.'),
    address: z
      .string({ required_error: 'Alamat/desa wajib diisi.' })
      .trim()
      .min(5, 'Alamat/desa minimal 5 karakter.'),
    farmerGroup: z
      .string()
      .trim()
      .max(150, 'Nama kelompok tani maksimal 150 karakter.')
      .optional()
      .or(z.literal('')),
    password: z
      .string({ required_error: 'Password wajib diisi.' })
      .min(8, 'Password minimal 8 karakter.')
      .max(100, 'Password maksimal 100 karakter.'),
  }),
};

const loginSchema = {
  body: z.object({
    email: z
      .string({ required_error: 'Email wajib diisi.' })
      .trim()
      .toLowerCase()
      .email('Format email tidak valid.'),
    password: z
      .string({ required_error: 'Password wajib diisi.' })
      .min(1, 'Password wajib diisi.'),
  }),
};

const forgotPasswordSchema = {
  body: z.object({
    email: z
      .string({ required_error: 'Email wajib diisi.' })
      .trim()
      .toLowerCase()
      .email('Format email tidak valid.'),
  }),
};

const resetPasswordSchema = {
  body: z.object({
    token: z
      .string({ required_error: 'Token reset password tidak ditemukan.' })
      .trim()
      .min(10, 'Token reset password tidak valid.'),
    newPassword: z
      .string({ required_error: 'Password baru wajib diisi.' })
      .min(8, 'Password baru minimal 8 karakter.')
      .max(100, 'Password baru maksimal 100 karakter.'),
  }),
};

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
