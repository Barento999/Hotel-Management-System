import { body, query } from "express-validator";

export const createRoomValidation = [
  body("room_number")
    .trim()
    .notEmpty()
    .withMessage("Room number is required")
    .isLength({ max: 10 })
    .withMessage("Room number must not exceed 10 characters"),
  body("room_type_id")
    .notEmpty()
    .withMessage("Room type is required")
    .isInt({ min: 1 })
    .withMessage("Room type must be a valid ID"),
  body("floor")
    .notEmpty()
    .withMessage("Floor is required")
    .isInt({ min: 1 })
    .withMessage("Floor must be a positive integer"),
  body("price_per_night")
    .notEmpty()
    .withMessage("Price per night is required")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
];

export const updateRoomValidation = [
  body("room_number")
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage("Room number must be between 1 and 10 characters"),
  body("room_type_id")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Room type must be a valid ID"),
  body("floor")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Floor must be a positive integer"),
  body("price_per_night")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),
];

export const roomQueryValidation = [
  query("status")
    .optional()
    .isIn(["AVAILABLE", "OCCUPIED", "MAINTENANCE", "RESERVED"])
    .withMessage("Invalid status filter"),
  query("type")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Type must be a valid room type ID"),
  query("floor")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Floor must be a positive integer"),
  query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum price must be a positive number"),
  query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum price must be a positive number"),
];
