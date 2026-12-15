const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Koneksi database MySQL (Prisma) berhasil.');

    app.listen(env.port, () => {
      console.log(`🚀 Server AgriTrace Backend berjalan di http://localhost:${env.port}`);
      console.log(`🔗 Frontend URL terkonfigurasi: ${env.frontendUrl}`);
    });
  } catch (err) {
    console.error('❌ Gagal menghubungkan database atau menjalankan server:', err);
    process.exit(1);
  }
};

startServer();
