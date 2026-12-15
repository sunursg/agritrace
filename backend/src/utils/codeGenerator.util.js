const { toDateString, getTodayDateString } = require('./date.util');

/**
 * Membuat kode unik berurutan:
 * - Batch: BTC-YYYYMMDD-XXX (contoh: BTC-20260924-001)
 * - Panen/Lot: LOT-YYYYMMDD-XXX (contoh: LOT-20260924-001)
 */
const generateBatchCode = async (tx, dateInput) => {
  const dateStr = (toDateString(dateInput) || getTodayDateString()).replace(/-/g, '');
  const prefix = `BTC-${dateStr}-`;

  const lastBatch = await tx.productionBatch.findFirst({
    where: {
      batchCode: {
        startsWith: prefix,
      },
    },
    orderBy: {
      batchCode: 'desc',
    },
    select: {
      batchCode: true,
    },
  });

  let nextSeq = 1;
  if (lastBatch && lastBatch.batchCode) {
    const parts = lastBatch.batchCode.split('-');
    const lastNum = parseInt(parts[2], 10);
    if (!Number.isNaN(lastNum)) {
      nextSeq = lastNum + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(3, '0')}`;
};

const generateLotCode = async (tx, dateInput) => {
  const dateStr = (toDateString(dateInput) || getTodayDateString()).replace(/-/g, '');
  const prefix = `LOT-${dateStr}-`;

  const lastHarvest = await tx.harvest.findFirst({
    where: {
      lotCode: {
        startsWith: prefix,
      },
    },
    orderBy: {
      lotCode: 'desc',
    },
    select: {
      lotCode: true,
    },
  });

  let nextSeq = 1;
  if (lastHarvest && lastHarvest.lotCode) {
    const parts = lastHarvest.lotCode.split('-');
    const lastNum = parseInt(parts[2], 10);
    if (!Number.isNaN(lastNum)) {
      nextSeq = lastNum + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(3, '0')}`;
};

module.exports = {
  generateBatchCode,
  generateLotCode,
};
