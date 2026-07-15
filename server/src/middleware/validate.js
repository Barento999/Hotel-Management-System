import { validationResult } from "express-validator";
import { error } from "../utils/response.js";

export function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const first = errors.array({ onlyFirstError: true })[0];
    return error(res, first.msg, 400);
  }

  next();
}
