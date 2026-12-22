const express = require('express');
const { getArtikelen, getArtikel, maakArtikel, updateArtikel, verwijderArtikel } = require('../controllers/kennisController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.get('/', getArtikelen);
router.get('/:id', getArtikel);
router.post('/', authorize('coordinator', 'directie'), maakArtikel);
router.put('/:id', authorize('coordinator', 'directie'), updateArtikel);
router.delete('/:id', authorize('directie'), verwijderArtikel);

module.exports = router;
