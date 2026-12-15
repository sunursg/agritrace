const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID batch tidak valid.'),
});

const batchBodySchema = z.object({
  productId: z.coerce
    .number({ invalid_type_error: 'Produk wajib dipilih.' })
    .int()
    .positive('Produk wajib dipilih.'),
  landId: z.coerce
    .number({ invalid_type_error: 'Lahan wajib dipilih.' })
    .int()
    .positive('Lahan wajib dipilih.'),
  plantingDate: z
    .string({ required_error: 'Tanggal tanam wajib diisi.' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tanam harus YYYY-MM-DD.'),
  seedSource: z
    .string({ required_error: 'Sumber benih wajib diisi.' })
    .trim()
    .min(3, 'Sumber benih minimal 3 karakter.')
    .max(200),
  notes: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .or(z.literal('')),
});

const createBatchSchema = {
  body: batchBodySchema,
};

const updateBatchSchema = {
  params: idParamSchema,
  body: batchBodySchema,
};

module.exports = {
  idParamSchema,
  createBatchSchema,
  updateBatchSchema,
};
