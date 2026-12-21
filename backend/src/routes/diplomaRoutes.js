const express = require('express');
const {
  getEisenLijst, getEisen, maakEisen, updateEisen, verwijderEisen,
  getVoortgang, startVoortgang, updateOnderdeel, verwijderVoortgang,
} = require('../controllers/diplomaController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// DiplomaEisen beheer
router.route('/eisen')
  .get(getEisenLijst)
  .post(authorize('coordinator', 'directie'), maakEisen);

router.route('/eisen/:id')
  .get(getEisen)
  .put(authorize('coordinator', 'directie'), updateEisen)
  .delete(authorize('directie'), verwijderEisen);

// Voortgang per leerling
router.route('/voortgang/:studentId')
  .get(getVoortgang)
  .post(authorize('vrijwilliger', 'coordinator', 'directie'), startVoortgang);

router.route('/voortgang/:studentId/:voortgangId/onderdeel/:onderdeelId')
  .patch(authorize('vrijwilliger', 'coordinator', 'directie'), updateOnderdeel);

router.route('/voortgang/:studentId/:voortgangId')
  .delete(authorize('coordinator', 'directie'), verwijderVoortgang);

module.exports = router;
