import logger from "../utils/logger.js";
import env from "../config/environment.js";
import { error } from "../utils/response.js";

export function errorHandler(err, req, res, _next) {
  logger.error(`${err.name}: ${err.message}`, {
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    stack: err.stack,
  });

  if (err.code === "P2025") {
    return error(res, "Resource not found", 404);
  }

  if (err.code === "P2002") {
    const field = err.meta?.target?.join(", ") || "field";
    return error(res, `Duplicate value for ${field}`, 409);
  }

  if (err.code && err.code.startsWith("P")) {
    return error(res, "Database operation failed", 500);
  }

  if (err.name === "JsonWebTokenError") {
    return error(res, "Invalid token", 401);
  }

  if (err.name === "TokenExpiredError") {
    return error(res, "Token has expired", 401);
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return error(res, messages[0] || "Validation failed", 400);
  }

  if (err.type === "entity.too.large") {
    return error(res, "Request body too large", 413);
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode === 500 ? "Internal server error" : err.message;

  const response = {
    success: false,
    message,
    data: null,
  };

  if (env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}
