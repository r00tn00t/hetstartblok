const express = require('express');
const { getAanwezigheid, getDashboard, getSessies, registreer, registreerBulk } = require('../controllers/leerlingAanwezigheidController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect, authorize('vrijwilliger', 'coordinator', 'directie'));

router.get('/', getAanwezigheid);
router.get('/dashboard', getDashboard);
router.get('/sessies', getSessies);
router.post('/', registreer);
router.post('/bulk', registreerBulk);

module.exports = router;
