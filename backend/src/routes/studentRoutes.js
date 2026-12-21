const express = require('express');
const { getStudents, getStudent, createStudent, updateStudent, deleteStudent, addZwemkaartItem, updateZwemkaartItem, deleteZwemkaartItem } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.route('/').get(getStudents).post(authorize('hoofdtrainer', 'coordinator'), createStudent);
router.route('/:id').get(getStudent).put(authorize('hoofdtrainer', 'coordinator'), updateStudent).delete(authorize('coordinator'), deleteStudent);
router.route('/:id/zwemkaart').post(authorize('hoofdtrainer', 'coordinator'), addZwemkaartItem);
router.route('/:id/zwemkaart/:itemId').put(authorize('hoofdtrainer', 'coordinator'), updateZwemkaartItem).delete(authorize('coordinator'), deleteZwemkaartItem);

module.exports = router;
