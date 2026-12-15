const { z } = require('zod');

const harvestIdParamSchema = {
  params: z.object({
    harvestId: z.coerce.number().int().positive('ID lot panen tidak valid.'),
  }),
};

const qrIdParamSchema = {
  params: z.object({
    id: z.coerce.number().int().positive('ID QR Code tidak valid.'),
  }),
};

const downloadQrSchema = {
  params: z.object({
    id: z.coerce.number().int().positive('ID QR Code tidak valid.'),
  }),
  query: z.object({
    format: z
      .string()
      .trim()
      .toLowerCase()
      .optional()
      .default('png')
      .pipe(
        z.enum(['png', 'svg'], {
          errorMap: () => ({ message: 'Format unduhan harus png atau svg.' }),
        })
      ),
  }),
};

module.exports = {
  harvestIdParamSchema,
  qrIdParamSchema,
  downloadQrSchema,
};
