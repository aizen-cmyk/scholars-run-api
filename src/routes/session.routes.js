const express = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const {
  startRules,
  statusRules,
  codeParam,
  nicknameRules
} = require('../validators/session.validator');
const { start, read, changeStatus } = require('../controllers/session.controller');
const { joinOrRejoin, listPlayers } = require('../controllers/player.controller');
const { answerQuestion, getLeaderboard } = require('../controllers/session.controller');

const router = express.Router();

router.post('/', requireUser('host'), startRules, validate, start);
router.get('/:code', codeParam, validate, read);
router.patch('/:code', requireUser('host'), codeParam, statusRules, validate, changeStatus);
router.post('/:code/players', requireUser(), codeParam, nicknameRules, validate, joinOrRejoin);
router.get('/:code/players', codeParam, validate, listPlayers);
router.post('/:code/answers', requireUser(), codeParam, validate, answerQuestion);
router.get('/:code/leaderboard', requireUser(), codeParam, validate, getLeaderboard);

module.exports = router;
