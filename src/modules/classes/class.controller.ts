import { Request, Response } from "express";
import { ClassService } from "./class.service";

export class ClassController {
  constructor(private classService = new ClassService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const classes = await this.classService.getAllClasses();
      return res.json(classes);
    } catch (error) {
      console.error("Error fetching classes:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid class id" });
      }

      const classEntity = await this.classService.getClassById(id);
      return res.json(classEntity);
    } catch (error: any) {
      if (error instanceof Error && error.message === "CLASS_NOT_FOUND") {
        return res.status(404).json({ message: "Class not found" });
      }

      console.error("Error fetching class:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { courseId, semester, shift } = req.body;

      const numericCourseId = Number(courseId);

      const classEntity = await this.classService.createClass(
        numericCourseId,
        semester,
        shift,
      );

      return res.status(201).json(classEntity);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "INVALID_SEMESTER") {
          return res.status(400).json({ message: "Invalid semester" });
        }

        if (error.message === "INVALID_SHIFT") {
          return res.status(400).json({ message: "Invalid shift" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "CLASS_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Class already exists for this course, semester and shift",
          });
        }
      }

      console.error("Error creating class:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { courseId, semester, shift } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid class id" });
      }

      const numericCourseId = Number(courseId);

      const classEntity = await this.classService.updateClass(
        id,
        numericCourseId,
        semester,
        shift,
      );

      return res.json(classEntity);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "INVALID_SEMESTER") {
          return res.status(400).json({ message: "Invalid semester" });
        }

        if (error.message === "INVALID_SHIFT") {
          return res.status(400).json({ message: "Invalid shift" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "CLASS_NOT_FOUND") {
          return res.status(404).json({ message: "Class not found" });
        }

        if (error.message === "CLASS_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Class already exists for this course, semester and shift",
          });
        }
      }

      console.error("Error updating class:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid class id" });
      }

      await this.classService.deleteClass(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "CLASS_NOT_FOUND") {
          return res.status(404).json({ message: "Class not found" });
        }

        if (error.message === "CLASS_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete class because there are enrollments, lessons or relations linked to it.",
          });
        }
      }

      console.error("Error deleting class:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
