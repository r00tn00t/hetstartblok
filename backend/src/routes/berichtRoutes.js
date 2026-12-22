const express = require('express');
const { getInbox, getVerzonden, stuurBericht, markeerGelezen, verwijderBericht } = require('../controllers/berichtController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.get('/inbox', getInbox);
router.get('/verzonden', getVerzonden);
router.post('/', stuurBericht);
router.patch('/:id/gelezen', markeerGelezen);
router.delete('/:id', verwijderBericht);

module.exports = router;
