const AuditLog = require('../models/AuditLog');

// Auditlog ophalen (directie), optioneel gefilterd op documentId
const getAuditLog = async (req, res, next) => {
  try {
    const { documentId, model, actie, zoek, limit = 100, skip = 0 } = req.query;
    const filter = {};
    if (documentId) filter.documentId = documentId;
    if (model) filter.model = model;
    if (actie) filter.actie = actie;
    if (zoek) filter.$or = [
      { gebruikerNaam: { $regex: zoek, $options: 'i' } },
      { documentNaam: { $regex: zoek, $options: 'i' } },
    ];
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).skip(Number(skip)).limit(Math.min(Number(limit), 500));
    const totaal = await AuditLog.countDocuments(filter);
    res.json({ logs, totaal });
  } catch (e) { next(e); }
};

module.exports = { getAuditLog };
