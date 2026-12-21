const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/snelstartController');

router.use(protect, authorize('directie'));

router.get('/status', ctrl.getStatus);
router.get('/relaties', ctrl.getRelaties);
router.post('/relaties', ctrl.maakRelatie);
router.get('/grootboekrekeningen', ctrl.getGrootboekrekeningen);
router.post('/facturen', ctrl.maakFactuur);

module.exports = router;
