const prisma = require('../config/prisma');

const recordAuditLog = async (
  dbClient,
  { adminId, action, targetType, targetId, reason = null, metadata = null, ipAddress = null }
) => {
  const client = dbClient || prisma;
  return client.auditLog.create({
    data: {
      adminId,
      action,
      targetType,
      targetId,
      reason,
      metadata: metadata || undefined,
      ipAddress,
    },
  });
};

module.exports = {
  recordAuditLog,
};
