const express = require('express');
const { getUsers, getUser, updateUser, deleteUser, goedkeurenUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('directie', 'coordinator'));

router.route('/').get(getUsers);
router.route('/:id').get(getUser).put(updateUser).delete(deleteUser);
router.patch('/:id/goedkeuren', goedkeurenUser);

module.exports = router;
