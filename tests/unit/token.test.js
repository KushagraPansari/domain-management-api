import { jest } from '@jest/globals';
import jwt from "jsonwebtoken";
import { generateToken } from "../../src/utils/token.js";

describe("Token Utils", () => {
  const mockUser = {
    _id: "507f1f77bcf86cd799439011",
    email: "test@example.com",
  };

  const mockRes = {
    cookie: jest.fn(),
  };

  beforeEach(() => {
    mockRes.cookie.mockClear();
    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRE = "7d";
  });

  describe("generateToken", () => {
    it("should generate a valid JWT token", () => {
      generateToken(mockUser, mockRes);

      expect(mockRes.cookie).toHaveBeenCalled();
      const [cookieName, token] = mockRes.cookie.mock.calls[0];

      expect(cookieName).toBe("token");
      expect(typeof token).toBe("string");

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      expect(decoded.id).toBe(mockUser._id);
    });

    it("should set cookie with correct options", () => {
      generateToken(mockUser, mockRes);

      const [, , options] = mockRes.cookie.mock.calls[0];

      expect(options.httpOnly).toBe(true);
      expect(options.sameSite).toBe("lax");
    });

    it("should set maxAge for cookie expiration", () => {
      generateToken(mockUser, mockRes);

      const [, , options] = mockRes.cookie.mock.calls[0];

      expect(options.maxAge).toBeDefined();
      expect(typeof options.maxAge).toBe("number");
      expect(options.maxAge).toBeGreaterThan(0);
    });
  });
});
