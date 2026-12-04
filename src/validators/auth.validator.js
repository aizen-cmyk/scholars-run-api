const { body } = require('express-validator');

const schoolIdRule = body('school_id')
  .exists()
  .withMessage('school_id is required')
  .bail()
  .isString()
  .withMessage('school_id must be text')
  .bail()
  .trim()
  .matches(/^2099-\d{4}$/)
  .withMessage('school_id must be in the format 2099-XXXX');

const fullNameRule = body('full_name')
  .exists()
  .withMessage('full_name is required')
  .bail()
  .isString()
  .withMessage('full_name must be text')
  .bail()
  .trim()
  .isLength({ min: 2, max: 100 })
  .withMessage('full_name must be between 2 and 100 characters');

const emailRule = body('email')
  .exists()
  .withMessage('email is required')
  .bail()
  .isString()
  .withMessage('email must be text')
  .bail()
  .trim()
  .isEmail()
  .withMessage('email must be a valid email address')
  .bail()
  .isLength({ max: 150 })
  .withMessage('email must be at most 150 characters');

const passwordRule = body('password')
  .exists()
  .withMessage('password is required')
  .bail()
  .isString()
  .withMessage('password must be text')
  .bail()
  .trim()
  .isLength({ min: 8, max: 72 })
  .withMessage('password must be between 8 and 72 characters')
  .bail()
  .matches(/[A-Za-z]/)
  .withMessage('password must contain at least one letter')
  .bail()
  .matches(/[0-9]/)
  .withMessage('password must contain at least one number');

const registerRules = [
  schoolIdRule,
  fullNameRule,
  emailRule,
  passwordRule
];

const loginRules = [
  schoolIdRule,
  body('password')
    .exists()
    .withMessage('password is required')
    .bail()
    .isString()
    .withMessage('password must be text')
];

module.exports = { registerRules, loginRules };
