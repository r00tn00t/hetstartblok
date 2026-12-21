const express = require('express');
const { getRooster, getRoosterItem, maakRoosterItem, updateRoosterItem, verwijderRoosterItem } = require('../controllers/roosterController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.get('/', getRooster);
router.get('/:id', getRoosterItem);
router.post('/', authorize('coordinator', 'directie'), maakRoosterItem);
router.put('/:id', authorize('coordinator', 'directie'), updateRoosterItem);
router.delete('/:id', authorize('coordinator', 'directie'), verwijderRoosterItem);

module.exports = router;
