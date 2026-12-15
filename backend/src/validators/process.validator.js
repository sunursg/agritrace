const { z } = require('zod');

const batchIdParamSchema = z.object({
  batchId: z.coerce.number().int().positive('ID batch tidak valid.'),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID proses produksi tidak valid.'),
});

const processBodySchema = z.object({
  activityType: z.enum(
    [
      'PENGOLAHAN_LAHAN',
      'PENANAMAN',
      'PEMUPUKAN',
      'PENGAIRAN',
      'PENGENDALIAN_HAMA',
      'PERAWATAN_LAIN',
    ],
    {
      errorMap: () => ({ message: 'Jenis kegiatan proses produksi tidak valid.' }),
    }
  ),
  activityDate: z
    .string({ required_error: 'Tanggal kegiatan wajib diisi.' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal kegiatan harus YYYY-MM-DD.'),
  description: z
    .string({ required_error: 'Deskripsi kegiatan wajib diisi.' })
    .trim()
    .min(5, 'Deskripsi kegiatan minimal 5 karakter.')
    .max(2000),
  inputUsed: z
    .string()
    .trim()
    .max(200, 'Nama input maksimal 200 karakter.')
    .optional()
    .or(z.literal('')),
  dosage: z
    .string()
    .trim()
    .max(100, 'Dosis maksimal 100 karakter.')
    .optional()
    .or(z.literal('')),
});

const createProcessSchema = {
  params: batchIdParamSchema,
  body: processBodySchema,
};

const updateProcessSchema = {
  params: idParamSchema,
  body: processBodySchema,
};

module.exports = {
  idParamSchema,
  createProcessSchema,
  updateProcessSchema,
};
