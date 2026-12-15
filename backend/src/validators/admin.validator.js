const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID tidak valid.'),
});

const createAdminSchema = {
  body: z.object({
    fullName: z
      .string({ required_error: 'Nama lengkap wajib diisi.' })
      .trim()
      .min(3, 'Nama lengkap minimal 3 karakter.')
      .max(150),
    email: z
      .string({ required_error: 'Email wajib diisi.' })
      .trim()
      .toLowerCase()
      .email('Format email tidak valid.'),
    phone: z
      .string({ required_error: 'Nomor HP wajib diisi.' })
      .trim()
      .min(8, 'Nomor HP minimal 8 digit.')
      .max(30),
    address: z
      .string({ required_error: 'Alamat wajib diisi.' })
      .trim()
      .min(5, 'Alamat minimal 5 karakter.'),
    password: z
      .string({ required_error: 'Password wajib diisi.' })
      .min(8, 'Password minimal 8 karakter.'),
  }),
};

const verifyFarmerSchema = {
  params: idParamSchema,
  body: z
    .object({
      decision: z.enum(['APPROVE', 'REJECT'], {
        errorMap: () => ({ message: 'Keputusan verifikasi harus APPROVE atau REJECT.' }),
      }),
      reason: z.string().trim().max(1000).optional().or(z.literal('')),
    })
    .superRefine((data, ctx) => {
      if (data.decision === 'REJECT' && (!data.reason || data.reason.trim().length < 5)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['reason'],
          message: 'Alasan penolakan wajib diisi minimal 5 karakter.',
        });
      }
    }),
};

const updateUserStatusSchema = {
  params: idParamSchema,
  body: z.object({
    status: z.enum(['ACTIVE', 'INACTIVE'], {
      errorMap: () => ({ message: 'Status pengguna harus ACTIVE atau INACTIVE.' }),
    }),
    reason: z
      .string({ required_error: 'Alasan perubahan status wajib diisi.' })
      .trim()
      .min(4, 'Alasan perubahan status minimal 4 karakter.')
      .max(1000),
  }),
};

const adminResetPasswordSchema = {
  params: idParamSchema,
  body: z.object({
    newPassword: z
      .string()
      .trim()
      .min(8, 'Password baru minimal 8 karakter.')
      .max(100)
      .optional()
      .or(z.literal('')),
  }),
};

const moderateQrSchema = {
  params: idParamSchema,
  body: z.object({
    status: z.enum(['ACTIVE', 'INACTIVE'], {
      errorMap: () => ({ message: 'Status QR Code harus ACTIVE atau INACTIVE.' }),
    }),
    reason: z
      .string({ required_error: 'Catatan/alasan perubahan status QR wajib diisi.' })
      .trim()
      .min(5, 'Catatan/alasan minimal 5 karakter.')
      .max(1000),
  }),
};

module.exports = {
  idParamSchema,
  createAdminSchema,
  verifyFarmerSchema,
  updateUserStatusSchema,
  adminResetPasswordSchema,
  moderateQrSchema,
};
