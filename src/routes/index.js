// The single place that maps URLs to route files.
// NOTE FOR THIS REPO: the kit omits /results. Keep the existing /results mount above currentUser.
const { Router } = require('express');
const currentUser = require('../middlewares/current-user');

const router = Router();

// Hub Contract endpoints: open to everyone, so they come before currentUser.
router.use('/health', require('./health.routes'));
router.use('/game-info', require('./game-info.routes'));
router.use('/results', require('./results.routes'));

// Docs routes (mounted before currentUser so Swagger is accessible)
router.use('/docs', require('./docs.routes'));

// From here on, req.user says who is calling (or null).
router.use(currentUser);

// Mount your modules here, one line each.
router.use('/tournament-sessions', require('./tournament-session.routes'));
router.use('/sessions', require('./session.routes'));
router.use('/auth', require('./auth.routes'));
router.use('/levels', require('./level.routes'));
router.use('/levels/:levelId/questions', require('./question.routes'));

module.exports = router;
