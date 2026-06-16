import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest, JwtPayload } from "../types/index.js";
import jwt from "jsonwebtoken";

/**
 * AUTH MIDDLEWARE
 * 
 * Protects routes that require authentication
 * 
 * What it does:
 * 1. Extracts JWT token from Authorization header
 * 2. Verifies the token signature and expiry
 * 3. Decodes the token to get userId and email
 * 4. Attaches user data to req.user
 * 5. Calls next() to proceed to route handler
 * 
 * Why this file is needed:
 * - Protects routes from unauthorized access
 * - Centralizes JWT verification logic
 * - Follows separation of concerns
 * - Makes protected routes easy to implement (just add middleware to route)
 * 
 * How to use:
 * - Import this middleware in routes file
 * - Add it to any route that requires authentication
 * - Example: router.get("/me", authMiddleware, getCurrentUser)
 */

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Step 1: Extract token from Authorization header
    // Expected format: "Bearer <token>"
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "No token provided. Please include Authorization header with Bearer token",
      });
      return;
    }

    // Extract token by removing "Bearer " prefix
    const token = authHeader.slice(7);

    // Step 2: Verify and decode JWT token
    // If token is invalid or expired, jwt.verify will throw an error
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    ) as JwtPayload;

    // Step 3: Attach user data to request object
    // This data will be accessible in route handlers via req.user
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
    };

    // Step 4: Call next() to proceed to route handler
    next();
  } catch (error) {
    // Handle different JWT errors
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: "Token expired. Please login again",
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        message: "Invalid token. Authentication failed",
      });
      return;
    }

    // Generic error
    res.status(500).json({
      success: false,
      message: "Authentication error",
    });
  }
};

/**
 * Optional: Middleware to check if user is admin
 * You can expand this later when you have admin roles
 * 
 * export const adminMiddleware = async (
 *   req: AuthenticatedRequest,
 *   res: Response,
 *   next: NextFunction
 * ): Promise<void> => {
 *   try {
 *     if (!req.user) {
 *       res.status(401).json({ success: false, message: "Unauthorized" });
 *       return;
 *     }
 *     // Add logic to check if user is admin
 *     // For now, just call next()
 *     next();
 *   } catch (error) {
 *     res.status(500).json({ success: false, message: "Authorization error" });
 *   }
 * };
 */
