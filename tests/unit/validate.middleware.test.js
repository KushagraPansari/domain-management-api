import { jest } from '@jest/globals';
import { z } from "zod";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../../src/middleware/validate.middleware.js";
import { ApiError } from "../../src/utils/ApiError.js";

describe("Validation Middleware", () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {},
      query: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  describe("validateBody", () => {
    const testSchema = z.object({
      email: z.string().email(),
      name: z.string().min(2),
    });

    it("should call next() for valid body data", () => {
      mockReq.body = { email: "test@example.com", name: "John" };
      const middleware = validateBody(testSchema);

      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockNext).not.toHaveBeenCalledWith(expect.any(Error));
    });

    it("should throw ApiError for invalid body data", () => {
      mockReq.body = { email: "invalid", name: "J" };
      const middleware = validateBody(testSchema);

      expect(() => middleware(mockReq, mockRes, mockNext)).toThrow(ApiError);
    });

    it("should transform data according to schema", () => {
      const schemaWithTransform = z.object({
        email: z.string().email().toLowerCase(),
      });
      mockReq.body = { email: "TEST@EXAMPLE.COM" };
      const middleware = validateBody(schemaWithTransform);

      middleware(mockReq, mockRes, mockNext);

      expect(mockReq.body.email).toBe("test@example.com");
    });
  });

  describe("validateParams", () => {
    const idSchema = z.object({
      id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID format"),
    });

    it("should call next() for valid params", () => {
      mockReq.params = { id: "507f1f77bcf86cd799439011" };
      const middleware = validateParams(idSchema);

      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it("should throw ApiError for invalid params", () => {
      mockReq.params = { id: "invalid-id" };
      const middleware = validateParams(idSchema);

      expect(() => middleware(mockReq, mockRes, mockNext)).toThrow(ApiError);
    });
  });

  describe("validateQuery", () => {
    const querySchema = z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
    });

    it("should call next() for valid query params", () => {
      mockReq.query = { page: "1", limit: "10" };
      const middleware = validateQuery(querySchema);

      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it("should call next() for empty query when all fields optional", () => {
      mockReq.query = {};
      const middleware = validateQuery(querySchema);

      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });
});
