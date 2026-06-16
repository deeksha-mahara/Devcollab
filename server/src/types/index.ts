import type { Request } from "express";

/**
 * Custom Express Request interface
 * Extends the standard Express Request to include authenticated user data
 * This allows us to attach user information after JWT verification
 */
export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

/**
 * JWT Payload interface
 * Defines the structure of data encoded in the JWT token
 */
export interface JwtPayload {
  userId: string;
  email: string;
}

/**
 * Auth Response interface
 * Standard response format for authentication endpoints
 */
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token?: string;
    user?: {
      id: string;
      username: string;
      email: string;
      avatar?: string;
    };
  };
}

/**
 * Project interface
 * Represents a project document in MongoDB
 */
export interface IProject {
  _id: string;
  title: string;
  description: string;
  owner: string; // User ID
  status: "active" | "archived" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create Project Request interface
 * Validates incoming project creation data
 */
export interface CreateProjectRequest {
  title: string;
  description: string;
}

/**
 * Project Response interface
 * Standard response format for project endpoints
 */
export interface ProjectResponse {
  success: boolean;
  message: string;
  data?: {
    project?: IProject | IProject[];
  };
}
