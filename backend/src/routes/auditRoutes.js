const express = require('express');
const { getAuditLog } = require('../controllers/auditController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();
router.use(protect, authorize('directie'));
router.get('/', getAuditLog);
module.exports = router;
