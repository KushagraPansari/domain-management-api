import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Middleware to check if user is authenticated
 */
export const isLoggedIn = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      throw new ApiError(401, "Authentication required. Please login.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findOne({
      _id: decoded.id,
      isActive: true,
    }).populate("company");

    if (!user) {
      res.clearCookie("token");
      throw new ApiError(401, "User not found or account deactivated");
    }

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof ApiError) {
      return next(err);
    }
    
    res.clearCookie("token");
    
    if (err.name === "JsonWebTokenError") {
      return next(new ApiError(401, "Invalid token"));
    }
    if (err.name === "TokenExpiredError") {
      return next(new ApiError(401, "Token expired. Please login again."));
    }
    
    return next(new ApiError(401, "Authentication failed"));
  }
};

/**
 * Middleware to check if user is admin
 */
export const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return next(new ApiError(403, "Access denied. Admin privileges required."));
  }
  next();
};
