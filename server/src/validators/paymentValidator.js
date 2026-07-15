import { body } from "express-validator";

export const createPaymentValidation = [
  body("booking_id")
    .notEmpty()
    .withMessage("Booking is required")
    .isInt({ min: 1 })
    .withMessage("Booking must be a valid ID"),
  body("amount")
    .notEmpty()
    .withMessage("Amount is required")
    .isFloat({ min: 0.01 })
    .withMessage("Amount must be greater than 0"),
  body("payment_method")
    .notEmpty()
    .withMessage("Payment method is required")
    .isIn(["CASH", "CREDIT_CARD", "DEBIT_CARD", "BANK_TRANSFER", "DIGITAL_WALLET"])
    .withMessage("Invalid payment method"),
];
