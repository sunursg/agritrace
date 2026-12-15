const QRCode = require('qrcode');
const env = require('../config/env');

const buildTraceUrl = (qrToken) => {
  return `${env.frontendUrl}/trace/${qrToken}`;
};

const generateQrDataUrl = async (qrToken) => {
  const url = buildTraceUrl(qrToken);
  return QRCode.toDataURL(url, {
    width: 420,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#064e3b',
      light: '#ffffff',
    },
  });
};

const generateQrPngBuffer = async (qrToken) => {
  const url = buildTraceUrl(qrToken);
  return QRCode.toBuffer(url, {
    type: 'png',
    width: 800,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#064e3b',
      light: '#ffffff',
    },
  });
};

const generateQrSvgString = async (qrToken) => {
  const url = buildTraceUrl(qrToken);
  return QRCode.toString(url, {
    type: 'svg',
    width: 800,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#064e3b',
      light: '#ffffff',
    },
  });
};

module.exports = {
  buildTraceUrl,
  generateQrDataUrl,
  generateQrPngBuffer,
  generateQrSvgString,
};
