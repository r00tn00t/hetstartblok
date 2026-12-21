const express = require('express');
const multer = require('multer');
const { importeerStudenten } = require('../controllers/importController');
const { protect, authorize } = require('../middleware/auth');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.originalname.match(/\.(csv|xlsx|xls)$/i)) return cb(null, true);
    cb(new Error('Alleen .csv, .xls of .xlsx bestanden zijn toegestaan'));
  },
});

const router = express.Router();
router.use(protect, authorize('coordinator', 'directie'));
router.post('/studenten', upload.single('bestand'), importeerStudenten);
module.exports = router;
