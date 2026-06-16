import type { Response } from "express";
import type {
  AuthenticatedRequest,
  CreateProjectRequest,
  ProjectResponse,
} from "../types/index.js";
import Project from "../models/Project.js";

/**
 * Create Project Controller
 *
 * Handles POST /api/projects
 * Creates a new project for the authenticated user
 *
 * Request body:
 * {
 *   "title": "My Project",
 *   "description": "This is my project description"
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "message": "Project created successfully",
 *   "data": { "project": {...} }
 * }
 */
export const createProject = async (
  req: AuthenticatedRequest,
  res: Response<ProjectResponse>
): Promise<void> => {
  try {
    const { title, description } = req.body as CreateProjectRequest;

    // Validate input
    if (!title || !description) {
      res.status(400).json({
        success: false,
        message: "Please provide both title and description",
      });
      return;
    }

    // Validate title length
    if (title.length < 3) {
      res.status(400).json({
        success: false,
        message: "Title must be at least 3 characters",
      });
      return;
    }

    // Validate description length
    if (description.length < 10) {
      res.status(400).json({
        success: false,
        message: "Description must be at least 10 characters",
      });
      return;
    }

    // Create new project
    const newProject = new Project({
      title: title.trim(),
      description: description.trim(),
      owner: req.user?.userId,
      status: "active",
    });

    // Save to database
    await newProject.save();

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: {
        project: {
          _id: newProject._id.toString(),
          title: newProject.title,
          description: newProject.description,
          owner: newProject.owner.toString(),
          status: newProject.status,
          createdAt: newProject.createdAt,
          updatedAt: newProject.updatedAt,
        },
      },
    });
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

/**
 * Get User's Projects Controller
 *
 * Handles GET /api/projects
 * Returns all projects owned by the authenticated user
 *
 * Response:
 * {
 *   "success": true,
 *   "message": "Projects retrieved successfully",
 *   "data": { "project": [...] }
 * }
 */
export const getUserProjects = async (
  req: AuthenticatedRequest,
  res: Response<ProjectResponse>
): Promise<void> => {
  try {
    // Ensure user ID exists
    if (!req.user?.userId) {
      res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
      return;
    }

    // Get all projects owned by the user
    const projects = await Project.find({ owner: req.user.userId })
      .populate("owner", "username email")
      .sort({ createdAt: -1 }); // Most recent first

    // Transform to response format
    const transformedProjects = projects.map((project) => ({
      _id: project._id.toString(),
      title: project.title,
      description: project.description,
      owner: project.owner.toString(),
      status: project.status,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    }));

    res.status(200).json({
      success: true,
      message: "Projects retrieved successfully",
      data: {
        project: transformedProjects,
      },
    });
  } catch (error) {
    console.error("Error retrieving projects:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve projects",
    });
  }
};

/**
 * Get Single Project Controller
 *
 * Handles GET /api/projects/:id
 * Returns a single project by ID (accessible to anyone)
 *
 * Response:
 * {
 *   "success": true,
 *   "message": "Project retrieved successfully",
 *   "data": { "project": {...} }
 * }
 *
 * Error responses:
 * - 404: Project not found
 */
export const getProjectById = async (
  req: AuthenticatedRequest,
  res: Response<ProjectResponse>
): Promise<void> => {
  try {
    const { id } = req.params;

    // Validate ID format
    if (!id || id.length !== 24) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID format",
      });
      return;
    }

    // Find project by ID
    const project = await Project.findById(id).populate(
      "owner",
      "username email"
    );

    // Check if project exists
    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Project retrieved successfully",
      data: {
        project: {
          _id: project._id.toString(),
          title: project.title,
          description: project.description,
          owner: project.owner.toString(),
          status: project.status,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
    });
  } catch (error) {
    console.error("Error retrieving project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve project",
    });
  }
};

/**
 * Update Project Controller
 *
 * Handles PATCH /api/projects/:id
 * Updates a project (only owner can update)
 *
 * Request body:
 * {
 *   "title": "Updated title",
 *   "description": "Updated description",
 *   "status": "archived"
 * }
 */
export const updateProject = async (
  req: AuthenticatedRequest,
  res: Response<ProjectResponse>
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    // Validate ID
    if (!id || id.length !== 24) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID format",
      });
      return;
    }

    // Find project
    const project = await Project.findById(id);

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    // Check ownership
    if (project.owner.toString() !== req.user?.userId) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to update this project",
      });
      return;
    }

    // Update fields if provided
    if (title) {
      if (title.length < 3) {
        res.status(400).json({
          success: false,
          message: "Title must be at least 3 characters",
        });
        return;
      }
      project.title = title.trim();
    }

    if (description) {
      if (description.length < 10) {
        res.status(400).json({
          success: false,
          message: "Description must be at least 10 characters",
        });
        return;
      }
      project.description = description.trim();
    }

    if (status) {
      if (!["active", "archived", "completed"].includes(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid status. Must be 'active', 'archived', or 'completed'",
        });
        return;
      }
      project.status = status;
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: {
        project: {
          _id: project._id.toString(),
          title: project.title,
          description: project.description,
          owner: project.owner.toString(),
          status: project.status,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
    });
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

/**
 * Delete Project Controller
 *
 * Handles DELETE /api/projects/:id
 * Deletes a project (only owner can delete)
 */
export const deleteProject = async (
  req: AuthenticatedRequest,
  res: Response<ProjectResponse>
): Promise<void> => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!id || id.length !== 24) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID format",
      });
      return;
    }

    // Find project
    const project = await Project.findById(id);

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    // Check ownership
    if (project.owner.toString() !== req.user?.userId) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to delete this project",
      });
      return;
    }

    // Delete project
    await Project.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};
