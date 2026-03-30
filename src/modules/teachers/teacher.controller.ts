import type { Request, Response } from "express";
import { TeacherService } from "./teacher.service";

function parseId(value: string | undefined): number {
  return Number(value);
}

export class TeacherController {
  constructor(private teacherService = new TeacherService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const teachers = await this.teacherService.getAllTeachers();
      return res.json(teachers);
    } catch (error) {
      console.error("getAll teachers error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid teacher id" });
      }

      const teacher = await this.teacherService.getTeacherById(id);
      return res.json(teacher);
    } catch (error: any) {
      if (error instanceof Error && error.message === "TEACHER_NOT_FOUND") {
        return res.status(404).json({ message: "Teacher not found" });
      }

      console.error("getById teacher error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { userId, siapeCode, teachingArea } = req.body;
      const numericUserId = Number(userId);

      const teacher = await this.teacherService.createTeacher(
        numericUserId,
        siapeCode,
        teachingArea,
      );

      return res.status(201).json(teacher);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_USER_ID") {
          return res.status(400).json({ message: "Invalid user id" });
        }

        if (error.message === "INVALID_SIAPE_CODE") {
          return res.status(400).json({ message: "Invalid SIAPE code" });
        }

        if (error.message === "INVALID_TEACHING_AREA") {
          return res.status(400).json({ message: "Invalid teaching area" });
        }

        if (error.message === "USER_NOT_FOUND") {
          return res.status(404).json({ message: "User not found" });
        }

        if (error.message === "USER_NOT_TEACHER") {
          return res
            .status(400)
            .json({ message: "User role must be TEACHER to create a teacher" });
        }

        if (error.message === "TEACHER_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Teacher already exists for this user",
          });
        }

        if (error.message === "TEACHER_SIAPE_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "SIAPE code already exists",
          });
        }
      }

      console.error("create teacher error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);
      const { siapeCode, teachingArea } = req.body;

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid teacher id" });
      }

      const teacher = await this.teacherService.updateTeacher(
        id,
        siapeCode,
        teachingArea,
      );

      return res.json(teacher);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_SIAPE_CODE") {
          return res.status(400).json({ message: "Invalid SIAPE code" });
        }

        if (error.message === "INVALID_TEACHING_AREA") {
          return res.status(400).json({ message: "Invalid teaching area" });
        }

        if (error.message === "TEACHER_NOT_FOUND") {
          return res.status(404).json({ message: "Teacher not found" });
        }

        if (error.message === "TEACHER_SIAPE_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "SIAPE code already exists",
          });
        }
      }

      console.error("update teacher error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid teacher id" });
      }

      await this.teacherService.deleteTeacher(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "TEACHER_NOT_FOUND") {
          return res.status(404).json({ message: "Teacher not found" });
        }

        if (error.message === "TEACHER_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete teacher because there are class subjects or justifications linked to it.",
          });
        }
      }

      console.error("delete teacher error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async createWithUser(req: Request, res: Response) {
    try {
      const { fullName, email, password, siapeCode, teachingArea } = req.body;

      const result = await this.teacherService.createUserAndTeacher(
        fullName,
        email,
        password,
        siapeCode,
        teachingArea,
      );

      return res.status(201).json(result);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_FULL_NAME") {
          return res.status(400).json({ message: "Invalid full name" });
        }

        if (error.message === "INVALID_EMAIL") {
          return res.status(400).json({ message: "Invalid email" });
        }

        if (error.message === "INVALID_PASSWORD") {
          return res.status(400).json({ message: "Invalid password" });
        }

        if (error.message === "INVALID_SIAPE_CODE") {
          return res.status(400).json({ message: "Invalid SIAPE code" });
        }

        if (error.message === "INVALID_TEACHING_AREA") {
          return res.status(400).json({ message: "Invalid teaching area" });
        }

        if (error.message === "EMAIL_ALREADY_IN_USE") {
          return res.status(409).json({ message: "Email is already in use" });
        }

        if (error.message === "TEACHER_SIAPE_ALREADY_EXISTS") {
          return res.status(409).json({ message: "SIAPE code already exists" });
        }
      }

      console.error("create user + teacher error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
