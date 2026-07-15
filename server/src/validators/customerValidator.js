import { body } from "express-validator";

export const createCustomerValidation = [
  body("full_name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ max: 100 })
    .withMessage("Full name must not exceed 100 characters"),
  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .isMobilePhone()
    .withMessage("Must be a valid phone number"),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Must be a valid email")
    .normalizeEmail(),
  body("passport_number")
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("Passport number must be between 1 and 30 characters"),
  body("national_id")
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("National ID must be between 1 and 30 characters"),
];

export const updateCustomerValidation = [
  body("full_name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Full name must be between 1 and 100 characters"),
  body("phone")
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage("Must be a valid phone number"),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Must be a valid email")
    .normalizeEmail(),
  body("passport_number")
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("Passport number must be between 1 and 30 characters"),
  body("national_id")
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("National ID must be between 1 and 30 characters"),
];
