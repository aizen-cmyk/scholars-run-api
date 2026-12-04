const { body, param } = require('express-validator');

const createRules = [
  body('level_number')
    .exists()
    .withMessage('level_number is required')
    .bail()
    .isInt({ min: 1 })
    .withMessage('level_number must be a whole number of 1 or greater')
    .toInt(),
  body('name')
    .exists()
    .withMessage('name is required')
    .bail()
    .isString()
    .withMessage('name must be text')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('name must be between 1 and 100 characters'),
  body('pass_score')
    .optional({ values: 'null' })
    .isInt({ min: 0, max: 100 })
    .withMessage('pass_score must be a whole number between 0 and 100')
    .toInt()
];

const updateRules = [
  body('level_number')
    .optional({ values: 'null' })
    .isInt({ min: 1 })
    .withMessage('level_number must be a whole number of 1 or greater')
    .toInt(),
  body('name')
    .optional({ values: 'null' })
    .isString()
    .withMessage('name must be text')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('name must be at most 100 characters'),
  body('pass_score')
    .optional({ values: 'null' })
    .isInt({ min: 0, max: 100 })
    .withMessage('pass_score must be a whole number between 0 and 100')
    .toInt(),
  body('picture')
    .optional({ values: 'null' })
    .isString()
    .withMessage('picture must be text')
    .bail()
    .isURL()
    .withMessage('picture must be a valid URL')
    .bail()
    .isLength({ max: 500 })
    .withMessage('picture must be at most 500 characters'),
  body()
    .custom((value) => {
      if (!value || Object.keys(value).length === 0) {
        throw new Error('send at least one of: level_number, name, pass_score, picture');
      }
      return true;
    })
    .withMessage('send at least one of: level_number, name, pass_score, picture')
];

const idParam = param('id')
  .isInt({ min: 1 })
  .withMessage('id must be a whole number of 1 or greater')
  .toInt();

module.exports = { createRules, updateRules, idParam };
