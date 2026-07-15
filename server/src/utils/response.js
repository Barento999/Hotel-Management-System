import { paginationMeta } from "./pagination.js";

export function success(res, data = null, message = "Success", statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function error(res, message = "Internal Server Error", statusCode = 500) {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
}

export function paginated(res, data, total, page, limit, message = "Success") {
  const meta = paginationMeta(total, page, limit);
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: meta,
  });
}
