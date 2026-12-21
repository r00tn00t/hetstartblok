const AuditLog = require('../models/AuditLog');

// Auditlog ophalen (directie), optioneel gefilterd op documentId
const getAuditLog = async (req, res, next) => {
  try {
    const { documentId, limit = 100, skip = 0 } = req.query;
    const filter = documentId ? { documentId } : {};
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).skip(Number(skip)).limit(Math.min(Number(limit), 500));
    const totaal = await AuditLog.countDocuments(filter);
    res.json({ logs, totaal });
  } catch (e) { next(e); }
};

module.exports = { getAuditLog };
