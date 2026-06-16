import type { Response } from "express";
import type { AuthenticatedRequest, JwtPayload, AuthResponse } from "../types/index.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * AUTH CONTROLLER
 * 
 * Handles all authentication-related operations:
 * - User registration with password hashing
 * - User login with password verification
 * - Retrieving current authenticated user
 * 
 * Why this file is needed:
 * - Separates business logic from route handlers
 * - Makes code reusable and testable
 * - Follows MVC (Model-View-Controller) pattern
 */

/**
 * Register a new user
 * 
 * Steps:
 * 1. Validate input (username, email, password)
 * 2. Check if user already exists
 * 3. Hash the password using bcryptjs
 * 4. Create new user in database
 * 5. Generate JWT token
 * 6. Return token and user data
 * 
 * @param req - Express request with body containing username, email, password
 * @param res - Express response
 */
export const registerUser = async (
  req: AuthenticatedRequest,
  res: Response<AuthResponse>
): Promise<void> => {
  try {
    const { username, email, password } = req.body;

    // Validation: Check if all required fields are provided
    if (!username || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Please provide username, email, and password",
      });
      return;
    }

    // Check if user already exists (by email)
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "Email already registered",
      });
      return;
    }

    // Hash password using bcryptjs
    // 10 is the salt rounds - higher = more secure but slower
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create new user document
    const newUser = new User({
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Save user to database
    await newUser.save();

    // Create JWT token payload with userId and email
    const jwtPayload: JwtPayload = {
      userId: newUser._id.toString(),
      email: newUser.email,
    };

    // Generate JWT token (valid for 7 days)
    const token = jwt.sign(jwtPayload, process.env.JWT_SECRET || "your-secret-key", {
      expiresIn: "7d",
    });

    // Send success response with token and user data
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        token,
        user: {
          id: newUser._id.toString(),
          username: newUser.username,
          email: newUser.email,
          avatar: newUser.avatar || "",
        },
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Error during registration",
    });
  }
};

/**
 * Login user
 * 
 * Steps:
 * 1. Validate input (email, password)
 * 2. Find user by email
 * 3. Compare provided password with stored hashed password
 * 4. Generate JWT token
 * 5. Return token and user data
 * 
 * @param req - Express request with body containing email, password
 * @param res - Express response
 */
export const loginUser = async (
  req: AuthenticatedRequest,
  res: Response<AuthResponse>
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validation: Check if both email and password are provided
    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
      return;
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    // Compare provided password with hashed password in database
    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    // Create JWT token payload
    const jwtPayload: JwtPayload = {
      userId: user._id.toString(),
      email: user.email,
    };

    // Generate JWT token (valid for 7 days)
    const token = jwt.sign(jwtPayload, process.env.JWT_SECRET || "your-secret-key", {
      expiresIn: "7d",
    });

    // Send success response with token and user data
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          avatar: user.avatar || "",
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Error during login",
    });
  }
};

/**
 * Get current authenticated user
 * 
 * Steps:
 * 1. Extract userId from JWT (done by middleware)
 * 2. Find user by userId
 * 3. Return user data (without password)
 * 
 * Note: This endpoint is protected by authMiddleware
 * The middleware verifies JWT and attaches user data to req.user
 * 
 * @param req - Authenticated Express request with user data
 * @param res - Express response
 */
export const getCurrentUser = async (
  req: AuthenticatedRequest,
  res: Response<AuthResponse>
): Promise<void> => {
  try {
    // req.user is attached by authMiddleware after JWT verification
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    // Find user by ID from JWT payload
    const user = await User.findById(req.user.userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    // Send user data (password is NOT sent)
    res.status(200).json({
      success: true,
      message: "User retrieved successfully",
      data: {
        user: {
          id: user._id.toString(),
          username: user.username,
          email: user.email,
          avatar: user.avatar || "",
        },
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving user",
    });
  }
};
