const express = require('express');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const {
  levelIdParam,
  questionIdParam,
  pageRule,
  limitRule,
  sortRule,
  searchRule,
  createQuestionRules,
  updateQuestionRules,
  createChoiceRules
} = require('../validators/question.validator');
const {
  listByLevel,
  createQuestion,
  updateQuestion,
  removeQuestion,
  createChoice
} = require('../controllers/question.controller');

const router = express.Router({ mergeParams: true });

router.use(requireUser('HOST', 'ADMIN'));

router.get(
  '/questions',
  levelIdParam,
  pageRule,
  limitRule,
  sortRule,
  searchRule,
  validate,
  listByLevel
);
router.post(
  '/questions',
  levelIdParam,
  createQuestionRules,
  validate,
  createQuestion
);
router.patch(
  '/questions/:questionId',
  levelIdParam,
  questionIdParam,
  updateQuestionRules,
  validate,
  updateQuestion
);
router.delete(
  '/questions/:questionId',
  levelIdParam,
  questionIdParam,
  validate,
  removeQuestion
);
router.post(
  '/questions/:questionId/choices',
  levelIdParam,
  questionIdParam,
  createChoiceRules,
  validate,
  createChoice
);

module.exports = router;
