const fs = require('fs');
const path = require('path');

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const ensureUploadDirs = () => {
  const subdirs = ['avatars', 'lands', 'products', 'processes'];
  if (!fs.existsSync(UPLOADS_ROOT)) {
    fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
  }
  for (const dir of subdirs) {
    const fullPath = path.join(UPLOADS_ROOT, dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    const gitkeep = path.join(fullPath, '.gitkeep');
    if (!fs.existsSync(gitkeep)) {
      fs.writeFileSync(gitkeep, '');
    }
  }
};

const deleteUploadedFile = (relativeUrl) => {
  if (!relativeUrl || typeof relativeUrl !== 'string') return;
  if (!relativeUrl.startsWith('/uploads/')) return;
  // Jangan hapus gambar bawaan seeder (berawalan seed-)
  const basename = path.basename(relativeUrl);
  if (basename.startsWith('seed-')) return;

  const cleanRel = relativeUrl.replace(/^\/uploads\//, '');
  const targetPath = path.resolve(UPLOADS_ROOT, cleanRel);

  if (!targetPath.startsWith(UPLOADS_ROOT)) {
    return;
  }

  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
  } catch (err) {
    console.warn('[FILE CLEANUP WARNING]', err.message);
  }
};

module.exports = {
  UPLOADS_ROOT,
  ensureUploadDirs,
  deleteUploadedFile,
};
