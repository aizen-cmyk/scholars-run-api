const express = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const { registerRules, loginRules } = require('../validators/auth.validator');
const { register, login, me } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', requireUser(), me);

module.exports = router;
