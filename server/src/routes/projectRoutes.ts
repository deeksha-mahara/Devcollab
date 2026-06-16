import express from "express";
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * Project Routes
 *
 * All routes require authentication via JWT token
 * Token should be passed in Authorization header: Bearer <token>
 *
 * Routes:
 * POST   /api/projects      - Create new project (authenticated)
 * GET    /api/projects      - Get user's projects (authenticated)
 * GET    /api/projects/:id  - Get single project by ID
 * PATCH  /api/projects/:id  - Update project (authenticated, owner only)
 * DELETE /api/projects/:id  - Delete project (authenticated, owner only)
 */

/**
 * POST /api/projects
 * Create a new project
 *
 * Requires: Authentication
 *
 * Request body:
 * {
 *   "title": "Project Title",
 *   "description": "Project Description"
 * }
 *
 * Response (201):
 * {
 *   "success": true,
 *   "message": "Project created successfully",
 *   "data": {
 *     "project": {
 *       "_id": "...",
 *       "title": "...",
 *       "description": "...",
 *       "owner": "...",
 *       "status": "active",
 *       "createdAt": "...",
 *       "updatedAt": "..."
 *     }
 *   }
 * }
 */
router.post("/", authMiddleware, createProject);

/**
 * GET /api/projects
 * Get all projects owned by the authenticated user
 *
 * Requires: Authentication
 *
 * Response (200):
 * {
 *   "success": true,
 *   "message": "Projects retrieved successfully",
 *   "data": {
 *     "project": [
 *       { "_id": "...", "title": "...", ... },
 *       { "_id": "...", "title": "...", ... }
 *     ]
 *   }
 * }
 */
router.get("/", authMiddleware, getUserProjects);

/**
 * GET /api/projects/:id
 * Get a single project by ID
 *
 * Requires: Authentication
 *
 * URL Parameters:
 * - id: MongoDB ObjectId of the project
 *
 * Response (200):
 * {
 *   "success": true,
 *   "message": "Project retrieved successfully",
 *   "data": {
 *     "project": {
 *       "_id": "...",
 *       "title": "...",
 *       "description": "...",
 *       "owner": "...",
 *       "status": "active",
 *       "createdAt": "...",
 *       "updatedAt": "..."
 *     }
 *   }
 * }
 *
 * Error (404):
 * {
 *   "success": false,
 *   "message": "Project not found"
 * }
 */
router.get("/:id", authMiddleware, getProjectById);

/**
 * PATCH /api/projects/:id
 * Update a project (owner only)
 *
 * Requires: Authentication + Ownership
 *
 * URL Parameters:
 * - id: MongoDB ObjectId of the project
 *
 * Request body (all optional):
 * {
 *   "title": "Updated Title",
 *   "description": "Updated Description",
 *   "status": "archived"
 * }
 *
 * Response (200):
 * {
 *   "success": true,
 *   "message": "Project updated successfully",
 *   "data": { "project": {...} }
 * }
 *
 * Error (403):
 * {
 *   "success": false,
 *   "message": "You are not authorized to update this project"
 * }
 */
router.patch("/:id", authMiddleware, updateProject);

/**
 * DELETE /api/projects/:id
/**
 * DELETE /api/projects/:id
 * Delete a project (owner only)
 *
 * Requires: Authentication + Ownership
 *
 * URL Parameters:
 * - id: MongoDB ObjectId of the project
 *
 * Response (200):
 * {
 *   "success": true,
 *   "message": "Project deleted successfully"
 * }
 *
 * Error (403):
 * {
 *   "success": false,
 *   "message": "You are not authorized to delete this project"
 * }
 */
router.delete("/:id", authMiddleware, deleteProject);

export default router;