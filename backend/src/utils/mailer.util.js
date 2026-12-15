const nodemailer = require('nodemailer');
const env = require('../config/env');

const isSmtpConfigured = () => {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
};

const printDevMailFallback = ({ to, subject, text, actionUrl, category }) => {
  const divider = '='.repeat(72);
  console.log('\n' + divider);
  console.log(`[AGRITRACE DEV MAILER FALLBACK] — ${category || 'NOTIFIKASI EMAIL'}`);
  console.log(divider);
  console.log(`Waktu    : ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB`);
  console.log(`Kepada   : ${to}`);
  console.log(`Subjek   : ${subject}`);
  if (actionUrl) {
    console.log(`Tautan   : ${actionUrl}`);
  }
  console.log('-'.repeat(72));
  console.log(text);
  console.log(divider + '\n');
};

const sendEmail = async ({ to, subject, text, html, actionUrl = null, category = 'NOTIFIKASI' }) => {
  if (!isSmtpConfigured()) {
    printDevMailFallback({ to, subject, text, actionUrl, category });
    return {
      sentViaSmtp: false,
      devFallback: true,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });

    await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html: html || text.replace(/\n/g, '<br/>'),
    });

    return {
      sentViaSmtp: true,
      devFallback: false,
    };
  } catch (err) {
    console.warn('[AGRITRACE MAILER WARNING] Gagal mengirim via SMTP, beralih ke Dev Fallback:', err.message);
    printDevMailFallback({ to, subject, text, actionUrl, category });
    return {
      sentViaSmtp: false,
      devFallback: true,
    };
  }
};

const sendPasswordResetEmail = async ({ to, fullName, resetToken }) => {
  const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
  const subject = 'Reset Password Akun AgriTrace Anda';
  const text = [
    `Halo ${fullName},`,
    '',
    'Kami menerima permintaan untuk mengatur ulang password akun AgriTrace Anda.',
    'Silakan buka tautan berikut (berlaku selama 1 jam):',
    resetUrl,
    '',
    'Jika Anda tidak merasa melakukan permintaan ini, abaikan pesan ini.',
    '',
    'Salam hangat,',
    'Tim AgriTrace',
  ].join('\n');

  const result = await sendEmail({
    to,
    subject,
    text,
    actionUrl: resetUrl,
    category: 'RESET PASSWORD',
  });

  return {
    ...result,
    resetUrl: env.nodeEnv !== 'production' ? resetUrl : undefined,
  };
};

const sendVerificationNotification = async ({ to, fullName, decision, reason }) => {
  const isApproved = decision === 'APPROVE';
  const loginUrl = `${env.frontendUrl}/login`;
  const subject = isApproved
    ? 'Selamat! Akun Petani AgriTrace Anda Telah Diverifikasi'
    : 'Pemberitahuan Status Verifikasi Akun Petani AgriTrace';

  const text = isApproved
    ? [
        `Halo ${fullName},`,
        '',
        'Pendaftaran akun Petani Anda di AgriTrace telah DISETUJUI oleh Administrator.',
        'Kini Anda dapat mengakses seluruh fitur pengelolaan Lahan, Produk, Batch Produksi, Panen, dan QR Code.',
        `Silakan masuk melalui: ${loginUrl}`,
        '',
        'Salam hangat,',
        'Tim AgriTrace',
      ].join('\n')
    : [
        `Halo ${fullName},`,
        '',
        'Mohon maaf, pendaftaran akun Petani Anda di AgriTrace saat ini DITOLAK oleh Administrator.',
        `Alasan Penolakan: ${reason || '-'}`,
        '',
        `Anda tetap dapat login ke ${loginUrl} untuk meninjau profil dan alasan penolakan.`,
        '',
        'Salam hangat,',
        'Tim AgriTrace',
      ].join('\n');

  return sendEmail({
    to,
    subject,
    text,
    actionUrl: loginUrl,
    category: isApproved ? 'VERIFIKASI DISETUJUI' : 'VERIFIKASI DITOLAK',
  });
};

const sendAdminPasswordResetNotification = async ({ to, fullName, temporaryPassword }) => {
  const loginUrl = `${env.frontendUrl}/login`;
  const subject = 'Password Akun AgriTrace Anda Direset oleh Administrator';
  const text = [
    `Halo ${fullName},`,
    '',
    'Administrator AgriTrace telah melakukan reset password pada akun Anda.',
    `Password Sementara Baru: ${temporaryPassword}`,
    '',
    `Silakan login di ${loginUrl} dan segera ubah password Anda di halaman Profil.`,
  ].join('\n');

  return sendEmail({
    to,
    subject,
    text,
    actionUrl: loginUrl,
    category: 'ADMIN RESET PASSWORD',
  });
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendVerificationNotification,
  sendAdminPasswordResetNotification,
};
