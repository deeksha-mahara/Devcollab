import { Router } from "express";
import { registerUser, loginUser, getCurrentUser } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

/**
 * AUTH ROUTES
 * 
 * Defines all authentication endpoints
 * 
 * Endpoints:
 * - POST /api/auth/register - Create new user account
 * - POST /api/auth/login - Login with email and password
 * - GET /api/auth/me - Get current user (protected route)
 * 
 * Why this file is needed:
 * - Organizes all auth-related routes in one place
 * - Makes it easy to add new auth endpoints
 * - Uses middleware to protect certain routes
 * - Separates concerns (routes, controllers, middleware)
 * 
 * Route structure:
 * - Each route maps to a specific controller function
 * - Public routes: register, login (no middleware)
 * - Protected routes: me (requires authMiddleware)
 */

const router = Router();

/**
 * POST /api/auth/register
 * 
 * Register a new user
 * 
 * Request body:
 * {
 *   "username": "john_doe",
 *   "email": "john@example.com",
 *   "password": "SecurePassword123"
 * }
 * 
 * Response (201 Created):
 * {
 *   "success": true,
 *   "message": "User registered successfully",
 *   "data": {
 *     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
 *     "user": {
 *       "id": "507f1f77bcf86cd799439011",
 *       "username": "john_doe",
 *       "email": "john@example.com",
 *       "avatar": ""
 *     }
 *   }
 * }
 * 
 * No middleware needed - public route
 */
router.post("/register", registerUser);

/**
 * POST /api/auth/login
 * 
 * Login user with email and password
 * 
 * Request body:
 * {
 *   "email": "john@example.com",
 *   "password": "SecurePassword123"
 * }
 * 
 * Response (200 OK):
 * {
 *   "success": true,
 *   "message": "Login successful",
 *   "data": {
 *     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
 *     "user": {
 *       "id": "507f1f77bcf86cd799439011",
 *       "username": "john_doe",
 *       "email": "john@example.com",
 *       "avatar": ""
 *     }
 *   }
 * }
 * 
 * No middleware needed - public route
 */
router.post("/login", loginUser);

/**
 * GET /api/auth/me
 * 
 * Get current authenticated user
 * 
 * Headers:
 * Authorization: Bearer <token>
 * 
 * Response (200 OK):
 * {
 *   "success": true,
 *   "message": "User retrieved successfully",
 *   "data": {
 *     "user": {
 *       "id": "507f1f77bcf86cd799439011",
 *       "username": "john_doe",
 *       "email": "john@example.com",
 *       "avatar": ""
 *     }
 *   }
 * }
 * 
 * Error (401 Unauthorized) - If no token provided:
 * {
 *   "success": false,
 *   "message": "No token provided. Please include Authorization header with Bearer token"
 * }
 * 
 * Protected by authMiddleware - requires valid JWT token
 */
router.get("/me", authMiddleware, getCurrentUser);

export default router;
