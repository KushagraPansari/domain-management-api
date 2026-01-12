import { ApiError } from "../../src/utils/ApiError.js";
import { ApiResponse } from "../../src/utils/ApiResponse.js";

describe("ApiError", () => {
  it("should create error with status code and message", () => {
    const error = new ApiError(400, "Bad request");

    expect(error.statusCode).toBe(400);
    expect(error.message).toBe("Bad request");
    expect(error.success).toBe(false);
  });

  it("should create error with custom errors array", () => {
    const errors = [{ field: "email", message: "Invalid email" }];
    const error = new ApiError(400, "Validation failed", errors);

    expect(error.errors).toEqual(errors);
  });

  it("should use default message when not provided", () => {
    const error = new ApiError(500);

    expect(error.message).toBe("Something went wrong");
  });

  it("should capture stack trace", () => {
    const error = new ApiError(404, "Not found");

    expect(error.stack).toBeDefined();
    expect(typeof error.stack).toBe("string");
    expect(error.stack.length).toBeGreaterThan(0);
  });

  it("should use provided stack when given", () => {
    const customStack = "Custom stack trace";
    const error = new ApiError(500, "Error", [], customStack);

    expect(error.stack).toBe(customStack);
  });
});

describe("ApiResponse", () => {
  it("should create success response with data", () => {
    const data = { user: { id: 1, name: "Test" } };
    const response = new ApiResponse(200, data, "Success");

    expect(response.statusCode).toBe(200);
    expect(response.data).toEqual(data);
    expect(response.message).toBe("Success");
    expect(response.success).toBe(true);
  });

  it("should mark success as true for status codes < 400", () => {
    const response = new ApiResponse(201, {}, "Created");

    expect(response.success).toBe(true);
  });

  it("should mark success as false for status codes >= 400", () => {
    const response = new ApiResponse(400, {}, "Error");

    expect(response.success).toBe(false);
  });

  it("should use default message when not provided", () => {
    const response = new ApiResponse(200, {});

    expect(response.message).toBe("Success");
  });
});
