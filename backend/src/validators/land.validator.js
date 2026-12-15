const { z } = require('zod');

const numericField = (fieldLabel, innerNumberSchema) =>
  z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? NaN : Number(val)),
    innerNumberSchema
  );

const landBodySchema = z.object({
  name: z
    .string({ required_error: 'Nama lahan wajib diisi.' })
    .trim()
    .min(3, 'Nama lahan minimal 3 karakter.')
    .max(150),
  address: z
    .string({ required_error: 'Alamat/desa lahan wajib diisi.' })
    .trim()
    .min(5, 'Alamat/desa lahan minimal 5 karakter.')
    .max(255),
  latitude: numericField(
    'Latitude',
    z
      .number({ invalid_type_error: 'Latitude harus berupa angka yang valid.' })
      .min(-90, 'Latitude minimal -90.')
      .max(90, 'Latitude maksimal 90.')
  ),
  longitude: numericField(
    'Longitude',
    z
      .number({ invalid_type_error: 'Longitude harus berupa angka yang valid.' })
      .min(-180, 'Longitude minimal -180.')
      .max(180, 'Longitude maksimal 180.')
  ),
  area: numericField(
    'Luas lahan',
    z
      .number({ invalid_type_error: 'Luas lahan harus berupa angka yang valid.' })
      .positive('Luas lahan harus lebih besar dari 0.')
  ),
  areaUnit: z.enum(['M2', 'HEKTAR'], {
    errorMap: () => ({ message: 'Satuan luas lahan harus M2 atau HEKTAR.' }),
  }),
  soilType: z
    .string({ required_error: 'Jenis tanah wajib diisi.' })
    .trim()
    .min(2, 'Jenis tanah minimal 2 karakter.')
    .max(100),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('ID lahan tidak valid.'),
});

const createLandSchema = {
  body: landBodySchema,
};

const updateLandSchema = {
  params: idParamSchema,
  body: landBodySchema,
};

const updateLandStatusSchema = {
  params: idParamSchema,
  body: z.object({
    status: z.enum(['ACTIVE', 'INACTIVE'], {
      errorMap: () => ({ message: 'Status lahan harus ACTIVE atau INACTIVE.' }),
    }),
  }),
};

module.exports = {
  idParamSchema,
  createLandSchema,
  updateLandSchema,
  updateLandStatusSchema,
};
