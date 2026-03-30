import { Request, Response } from "express";
import { CourseService } from "./course.service";

export class CourseController {
  constructor(private courseService = new CourseService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const courses = await this.courseService.getAllCourses();
      return res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid course id" });
      }

      const course = await this.courseService.getCourseById(id);
      return res.json(course);
    } catch (error: any) {
      if (error instanceof Error && error.message === "COURSE_NOT_FOUND") {
        return res.status(404).json({ message: "Course not found" });
      }

      console.error("Error fetching course:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { name } = req.body;

      const course = await this.courseService.createCourse(name);
      return res.status(201).json(course);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_NAME") {
          return res.status(400).json({ message: "Invalid course name" });
        }

        if (error.message === "COURSE_NAME_ALREADY_EXISTS") {
          return res
            .status(409)
            .json({ message: "Course name already exists" });
        }
      }

      console.error("Error creating course:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { name } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid course id" });
      }

      const course = await this.courseService.updateCourse(id, name);
      return res.json(course);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_NAME") {
          return res.status(400).json({ message: "Invalid course name" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "COURSE_NAME_ALREADY_EXISTS") {
          return res
            .status(409)
            .json({ message: "Course name already exists" });
        }
      }

      console.error("Error updating course:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid course id" });
      }

      await this.courseService.deleteCourse(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "COURSE_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete course because there are classes or students linked to it.",
          });
        }
      }

      console.error("Error deleting course:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
