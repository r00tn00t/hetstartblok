const express = require('express');
const { getAanwezigheid, getSessies, registreerAanwezigheid, getVrijwilligersLocatie } = require('../controllers/aanwezigheidController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect, authorize('vrijwilliger', 'coordinator', 'directie'));

router.get('/', getAanwezigheid);
router.get('/sessies', getSessies);
router.get('/vrijwilligers/:locatie', authorize('coordinator', 'directie'), getVrijwilligersLocatie);
router.post('/', registreerAanwezigheid);

module.exports = router;
