const express = require('express');
const {
  getStudents, getStudent, createStudent, updateStudent, deleteStudent,
  addZwemkaartItem, updateZwemkaartItem, deleteZwemkaartItem,
} = require('../controllers/studentController');
const { protect, authorize, scopeStudents } = require('../middleware/auth');

const router = express.Router();
router.use(protect, scopeStudents);

// Leerlingenlijst en aanmaken
router.route('/')
  .get(getStudents)
  .post(authorize('coordinator', 'directie'), createStudent);

// Leerling detail, bewerken, verwijderen
router.route('/:id')
  .get(getStudent)
  .put(authorize('vrijwilliger', 'coordinator', 'directie'), updateStudent)
  .delete(authorize('coordinator', 'directie'), deleteStudent);

// Zwemkaart toevoegen
router.route('/:id/zwemkaart')
  .post(authorize('vrijwilliger', 'coordinator', 'directie'), addZwemkaartItem);

// Zwemkaart item bewerken / verwijderen
router.route('/:id/zwemkaart/:itemId')
  .put(authorize('vrijwilliger', 'coordinator', 'directie'), updateZwemkaartItem)
  .delete(authorize('coordinator', 'directie'), deleteZwemkaartItem);

module.exports = router;
