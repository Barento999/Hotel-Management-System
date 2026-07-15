import multer from "multer";
import { error } from "../utils/response.js";

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  if (ALLOWED_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpeg, jpg, png, gif, webp) are allowed"));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export const uploadSingle = (fieldName) => (req, res, next) => {
  upload.single(fieldName)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return error(res, "File size exceeds the 5MB limit", 400);
      }
      return error(res, err.message, 400);
    }
    if (err) {
      return error(res, err.message, 400);
    }
    next();
  });
};

export const uploadMultiple = (fieldName, maxCount = 5) => (req, res, next) => {
  upload.array(fieldName, maxCount)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return error(res, "File size exceeds the 5MB limit", 400);
      }
      if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return error(res, `Too many files. Maximum ${maxCount} allowed`, 400);
      }
      return error(res, err.message, 400);
    }
    if (err) {
      return error(res, err.message, 400);
    }
    next();
  });
};
