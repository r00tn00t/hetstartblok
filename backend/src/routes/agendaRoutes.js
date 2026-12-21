const express = require('express');
const { getAgenda, maakAgendaItem, updateAgendaItem, verwijderAgendaItem } = require('../controllers/agendaController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.get('/', getAgenda);
router.post('/', authorize('coordinator', 'directie'), maakAgendaItem);
router.put('/:id', authorize('coordinator', 'directie'), updateAgendaItem);
router.delete('/:id', authorize('coordinator', 'directie'), verwijderAgendaItem);

module.exports = router;
