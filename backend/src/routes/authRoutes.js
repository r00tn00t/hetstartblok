const express = require('express');
const { register, registerVrijwilliger, registerOuder, login, getMe, wachtwoordVergeten, wachtwoordResetten } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

// Publieke registratie
router.post('/register/vrijwilliger', registerVrijwilliger);
router.post('/register/ouder', registerOuder);

// Directie-only: account aanmaken
router.post('/register', protect, authorize('directie'), register);

router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/wachtwoord-vergeten', wachtwoordVergeten);
router.post('/wachtwoord-resetten/:token', wachtwoordResetten);
module.exports = router;
