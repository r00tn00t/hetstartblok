const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  gebruiker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  gebruikerNaam: { type: String, default: 'Systeem' },
  actie: { type: String, required: true }, // 'aangemaakt' | 'bijgewerkt' | 'verwijderd' | 'ingelogd' | 'geimporteerd'
  model: { type: String, required: true }, // 'Student' | 'User' | 'Groep'
  documentId: { type: mongoose.Schema.Types.ObjectId, default: null },
  documentNaam: { type: String, default: '' },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ documentId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
