import { ApiError } from "../utils/ApiError.js";

/**
 * Creates a validation middleware for request body
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 */
export const validateBody = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      throw new ApiError(400, "Validation failed", errors);
    }

    // Replace body with validated & transformed data
    req.body = result.data;
    next();
  };
};

/**
 * Creates a validation middleware for URL params
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 */
export const validateParams = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      throw new ApiError(400, "Invalid parameters", errors);
    }

    req.params = result.data;
    next();
  };
};

/**
 * Creates a validation middleware for query params
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 */
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      throw new ApiError(400, "Invalid query parameters", errors);
    }

    req.query = result.data;
    next();
  };
};
