const express = require('express');
const {
  getEisenLijst, getEisen, maakEisen, updateEisen, verwijderEisen,
  getVoortgang, startVoortgang, updateOnderdeel, verwijderVoortgang,
} = require('../controllers/diplomaController');
const { protect, authorize, scopeStudents } = require('../middleware/auth');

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

// Voortgang per leerling — scopeStudents controleert toegang
router.route('/voortgang/:studentId')
  .get(scopeStudents, getVoortgang)
  .post(authorize('vrijwilliger', 'coordinator', 'directie'), scopeStudents, startVoortgang);

router.route('/voortgang/:studentId/:voortgangId/onderdeel/:onderdeelId')
  .patch(authorize('vrijwilliger', 'coordinator', 'directie'), scopeStudents, updateOnderdeel);

router.route('/voortgang/:studentId/:voortgangId')
  .delete(authorize('coordinator', 'directie'), scopeStudents, verwijderVoortgang);

module.exports = router;
