const express = require('express');
const { getBadindelingen, getBadindeling, maakBadindeling, updateBadindeling, verwijderBadindeling } = require('../controllers/badindelingController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();
router.use(protect, authorize('coordinator', 'directie'));
router.route('/').get(getBadindelingen).post(maakBadindeling);
router.route('/:id').get(getBadindeling).put(updateBadindeling).delete(verwijderBadindeling);
module.exports = router;
