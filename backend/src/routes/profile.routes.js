const express = require('express');
const profileController = require('../controllers/profile.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { uploadAvatar } = require('../middlewares/upload.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { updateProfileSchema, changePasswordSchema } = require('../validators/profile.validator');

const router = express.Router();

// Dapat diakses oleh ADMIN maupun PETANI (termasuk PENDING / REJECTED)
router.use(authenticate);

router.get('/', profileController.getProfile);
router.put(
  '/',
  uploadAvatar.single('avatar'),
  validate(updateProfileSchema),
  profileController.updateProfile
);
router.put('/password', validate(changePasswordSchema), profileController.changePassword);

module.exports = router;
