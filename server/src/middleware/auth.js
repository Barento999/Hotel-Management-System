import jwt from "jsonwebtoken";
import { prisma } from "../config/database.js";
import env from "../config/environment.js";
import { error } from "../utils/response.js";
import logger from "../utils/logger.js";

export async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return error(res, "No token provided", 401);
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        avatar: true,
      },
    });

    if (!user) {
      return error(res, "User not found", 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return error(res, "Token has expired", 401);
    }
    if (err.name === "JsonWebTokenError") {
      return error(res, "Invalid token", 401);
    }
    logger.error("Auth middleware error:", err);
    return error(res, "Authentication failed", 401);
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, "Not authenticated", 401);
    }

    if (!roles.includes(req.user.role)) {
      return error(res, "Insufficient permissions", 403);
    }

    next();
  };
}
