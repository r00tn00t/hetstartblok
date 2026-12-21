const express = require('express');
const { getIdeen, maakIdee, stemOpIdee, updateIdee, verwijderIdee } = require('../controllers/ideeController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect);

router.route('/').get(getIdeen).post(maakIdee);
router.patch('/:id/stem', stemOpIdee);
router.patch('/:id', authorize('coordinator', 'directie'), updateIdee);
router.delete('/:id', verwijderIdee);

module.exports = router;
