const { z } = require('zod');

const batchIdParamSchema = z.object({
  batchId: z.coerce.number().int().positive('ID batch tidak valid.'),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID panen tidak valid.'),
});

const harvestBodySchema = z.object({
  harvestDate: z
    .string({ required_error: 'Tanggal panen wajib diisi.' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal panen harus YYYY-MM-DD.'),
  quantity: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? NaN : Number(val)),
    z
      .number({ invalid_type_error: 'Jumlah panen harus berupa angka.' })
      .positive('Jumlah hasil panen harus lebih dari 0.')
  ),
  unit: z
    .string({ required_error: 'Satuan hasil panen wajib diisi.' })
    .trim()
    .min(1, 'Satuan wajib diisi.')
    .max(50),
  qualityGrade: z.enum(['GRADE_A', 'GRADE_B', 'GRADE_C', 'STANDAR'], {
    errorMap: () => ({ message: 'Grade kualitas harus dipilih (Grade A / B / C / Standar).' }),
  }),
  notes: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .or(z.literal('')),
});

const createHarvestSchema = {
  params: batchIdParamSchema,
  body: harvestBodySchema,
};

const updateHarvestSchema = {
  params: idParamSchema,
  body: harvestBodySchema,
};

module.exports = {
  idParamSchema,
  createHarvestSchema,
  updateHarvestSchema,
};
