import mongoose, { Document, Schema } from "mongoose";
import type { IProject } from "../types/index.js";

/**
 * Project Document interface
 * Extends Mongoose Document
 */
interface ProjectDocument extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  owner: mongoose.Types.ObjectId;
  status: "active" | "archived" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<ProjectDocument>(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      minlength: [10, "Description must be at least 10 characters"],
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Project owner is required"],
    },
    status: {
      type: String,
      enum: {
        values: ["active", "archived", "completed"],
        message: "Status must be either 'active', 'archived', or 'completed'",
      },
      default: "active",
    },
  },
  { timestamps: true }
);

/**
 * Project Model
 * Used to interact with projects in MongoDB
 *
 * Example usage:
 * const project = new Project({ title: "My Project", description: "..." });
 * await project.save();
 */
const Project = mongoose.model<ProjectDocument>("Project", projectSchema);

export default Project;
