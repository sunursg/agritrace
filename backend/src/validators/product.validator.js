const { z } = require('zod');

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID produk tidak valid.'),
});

const productBodySchema = z.object({
  name: z
    .string({ required_error: 'Nama komoditas wajib diisi.' })
    .trim()
    .min(2, 'Nama komoditas minimal 2 karakter.')
    .max(150),
  category: z
    .string({ required_error: 'Kategori komoditas wajib diisi.' })
    .trim()
    .min(2, 'Kategori minimal 2 karakter.')
    .max(100),
  variety: z
    .string({ required_error: 'Varietas wajib diisi.' })
    .trim()
    .min(1, 'Varietas wajib diisi.')
    .max(100),
  unit: z
    .string({ required_error: 'Satuan produk wajib diisi.' })
    .trim()
    .min(1, 'Satuan produk wajib diisi.')
    .max(50),
  description: z
    .string()
    .trim()
    .max(2000, 'Deskripsi maksimal 2000 karakter.')
    .optional()
    .or(z.literal('')),
});

const createProductSchema = {
  body: productBodySchema,
};

const updateProductSchema = {
  params: idParamSchema,
  body: productBodySchema,
};

module.exports = {
  idParamSchema,
  createProductSchema,
  updateProductSchema,
};
