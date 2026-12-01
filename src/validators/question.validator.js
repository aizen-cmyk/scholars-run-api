const { body, param, query } = require('express-validator');

const levelIdParam = param('levelId')
  .isInt({ min: 1 })
  .withMessage('levelId must be a whole number of 1 or greater')
  .toInt();

const questionIdParam = param('questionId')
  .isInt({ min: 1 })
  .withMessage('questionId must be a whole number of 1 or greater')
  .toInt();

const pageRule = query('page')
  .optional({ values: 'null' })
  .isInt({ min: 1 })
  .withMessage('page must be a whole number of 1 or greater')
  .toInt();

const limitRule = query('limit')
  .optional({ values: 'null' })
  .isInt({ min: 1, max: 100 })
  .withMessage('limit must be a whole number between 1 and 100')
  .toInt();

const sortRule = query('sort')
  .optional({ values: 'null' })
    .isString()
    .withMessage('sort must be text')
    .bail()
    .trim()
    .isIn(['position', 'prompt', 'base_points', 'time_limit'])
    .withMessage("sort must be one of: position, prompt, base_points, time_limit");

const searchRule = query('q')
  .optional({ values: 'null' })
  .isString()
  .withMessage('q must be text')
  .bail()
  .trim()
  .isLength({ max: 100 })
  .withMessage('q must be at most 100 characters');

const createQuestionRules = [
  levelIdParam,
  body('prompt')
    .exists()
    .withMessage('prompt is required')
    .bail()
    .isString()
    .withMessage('prompt must be text')
    .bail()
    .trim()
    .isLength({ min: 1 })
    .withMessage('prompt must not be empty'),
  body('explanation')
    .optional({ values: 'null' })
    .isString()
    .withMessage('explanation must be text')
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('explanation must be at most 1000 characters'),
  body('time_limit')
    .optional({ values: 'null' })
    .isInt({ min: 5, max: 300 })
    .withMessage('time_limit must be a whole number between 5 and 300')
    .toInt(),
  body('base_points')
    .optional({ values: 'null' })
    .isInt({ min: 1, max: 10000 })
    .withMessage('base_points must be a whole number between 1 and 10000')
    .toInt()
];

const updateQuestionRules = [
  questionIdParam,
  body('prompt')
    .optional({ values: 'null' })
    .isString()
    .withMessage('prompt must be text')
    .bail()
    .trim()
    .isLength({ min: 1 })
    .withMessage('prompt must not be empty'),
  body('explanation')
    .optional({ values: 'null' })
    .isString()
    .withMessage('explanation must be text')
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('explanation must be at most 1000 characters'),
  body('time_limit')
    .optional({ values: 'null' })
    .isInt({ min: 5, max: 300 })
    .withMessage('time_limit must be a whole number between 5 and 300')
    .toInt(),
  body('base_points')
    .optional({ values: 'null' })
    .isInt({ min: 1, max: 10000 })
    .withMessage('base_points must be a whole number between 1 and 10000')
    .toInt(),
  body()
    .custom((value) => {
      if (!value || Object.keys(value).length === 0) {
        throw new Error('send at least one of: prompt, explanation, time_limit, base_points');
      }
      return true;
    })
    .withMessage('send at least one of: prompt, explanation, time_limit, base_points')
];

const createChoiceRules = [
  questionIdParam,
  body('choice_text')
    .exists()
    .withMessage('choice_text is required')
    .bail()
    .isString()
    .withMessage('choice_text must be text')
    .bail()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('choice_text must be between 1 and 255 characters'),
  body('choice_order')
    .exists()
    .withMessage('choice_order is required')
    .bail()
    .isInt({ min: 1 })
    .withMessage('choice_order must be a whole number of 1 or greater')
    .toInt(),
  body('is_correct')
    .optional({ values: 'null' })
    .isBoolean({ strict: true })
    .withMessage('is_correct must be a boolean')
];

module.exports = {
  levelIdParam,
  questionIdParam,
  pageRule,
  limitRule,
  sortRule,
  searchRule,
  createQuestionRules,
  updateQuestionRules,
  createChoiceRules
};
