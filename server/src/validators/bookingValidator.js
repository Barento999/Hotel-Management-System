import { body, query } from "express-validator";

export const createBookingValidation = [
  body("customer_id")
    .notEmpty()
    .withMessage("Customer is required")
    .isInt({ min: 1 })
    .withMessage("Customer must be a valid ID"),
  body("room_id")
    .notEmpty()
    .withMessage("Room is required")
    .isInt({ min: 1 })
    .withMessage("Room must be a valid ID"),
  body("check_in_date")
    .notEmpty()
    .withMessage("Check-in date is required")
    .isISO8601()
    .withMessage("Check-in date must be a valid date"),
  body("check_out_date")
    .notEmpty()
    .withMessage("Check-out date is required")
    .isISO8601()
    .withMessage("Check-out date must be a valid date")
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.check_in_date)) {
        throw new Error("Check-out date must be after check-in date");
      }
      return true;
    }),
];

export const updateBookingValidation = [
  body("check_in_date")
    .optional()
    .isISO8601()
    .withMessage("Check-in date must be a valid date"),
  body("check_out_date")
    .optional()
    .isISO8601()
    .withMessage("Check-out date must be a valid date")
    .custom((value, { req }) => {
      const checkIn = req.body.check_in_date;
      if (checkIn && new Date(value) <= new Date(checkIn)) {
        throw new Error("Check-out date must be after check-in date");
      }
      return true;
    }),
  body("status")
    .optional()
    .isIn(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"])
    .withMessage("Invalid booking status"),
];

export const bookingQueryValidation = [
  query("status")
    .optional()
    .isIn(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"])
    .withMessage("Invalid status filter"),
  query("from_date")
    .optional()
    .isISO8601()
    .withMessage("From date must be a valid date"),
  query("to_date")
    .optional()
    .isISO8601()
    .withMessage("To date must be a valid date"),
];
