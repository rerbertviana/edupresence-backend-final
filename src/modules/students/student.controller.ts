import type { Request, Response } from "express";
import { StudentService } from "./student.service";

function parseId(value: string | undefined): number {
  return Number(value);
}

export class StudentController {
  constructor(private studentService = new StudentService()) {}

  async getAll(req: Request, res: Response) {
    try {
      const courseIdRaw = req.query.courseId as string | undefined;

      if (courseIdRaw !== undefined) {
        const courseId = Number(courseIdRaw);

        const students =
          await this.studentService.getStudentsByCourseId(courseId);

        return res.json(students);
      }

      const students = await this.studentService.getAllStudents();
      return res.json(students);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }
      }

      console.error("getAll students error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid student id" });
      }

      const student = await this.studentService.getStudentById(id);
      return res.json(student);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }
      }

      console.error("getById student error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { userId, registrationNumber, courseId, currentSemester } =
        req.body;

      const numericUserId = Number(userId);
      const numericCourseId = Number(courseId);
      const numericCurrentSemester = Number(currentSemester);

      const student = await this.studentService.createStudent(
        numericUserId,
        registrationNumber,
        numericCourseId,
        numericCurrentSemester,
      );

      return res.status(201).json(student);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_USER_ID") {
          return res.status(400).json({ message: "Invalid user id" });
        }

        if (error.message === "INVALID_REGISTRATION_NUMBER") {
          return res
            .status(400)
            .json({ message: "Invalid registration number" });
        }

        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "INVALID_CURRENT_SEMESTER") {
          return res.status(400).json({ message: "Invalid current semester" });
        }

        if (error.message === "USER_NOT_FOUND") {
          return res.status(404).json({ message: "User not found" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "STUDENT_REGISTRATION_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Student registration number already exists",
          });
        }

        if (error.message === "USER_ROLE_MUST_BE_STUDENT") {
          return res.status(400).json({
            message:
              "User must have role STUDENT to be linked to a student record",
          });
        }

        if (error.message === "USER_ALREADY_HAS_STUDENT") {
          return res.status(409).json({
            message: "User already has a student record linked",
          });
        }
      }

      console.error("create student error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);
      const { registrationNumber, courseId, currentSemester } = req.body;

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid student id" });
      }

      const numericCourseId = Number(courseId);
      const numericCurrentSemester = Number(currentSemester);

      const student = await this.studentService.updateStudent(
        id,
        registrationNumber,
        numericCourseId,
        numericCurrentSemester,
      );

      return res.json(student);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_REGISTRATION_NUMBER") {
          return res
            .status(400)
            .json({ message: "Invalid registration number" });
        }

        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "INVALID_CURRENT_SEMESTER") {
          return res.status(400).json({ message: "Invalid current semester" });
        }

        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "STUDENT_REGISTRATION_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Student registration number already exists",
          });
        }

        if (error.message === "STUDENT_CANNOT_CHANGE_COURSE_WITH_ENROLLMENTS") {
          return res.status(400).json({
            message:
              "Student cannot change course because they are already enrolled in a class",
          });
        }
      }

      console.error("update student error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid student id" });
      }

      await this.studentService.deleteStudent(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "STUDENT_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete student because there are enrollments, attendance records or devices linked to it.",
          });
        }
      }

      console.error("delete student error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async createWithUser(req: Request, res: Response) {
    try {
      const {
        fullName,
        email,
        password,
        registrationNumber,
        courseId,
        currentSemester,
      } = req.body;

      const numericCourseId = Number(courseId);
      const numericCurrentSemester = Number(currentSemester);

      const result = await this.studentService.createUserAndStudent(
        fullName,
        email,
        password,
        registrationNumber,
        numericCourseId,
        numericCurrentSemester,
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

        if (error.message === "INVALID_REGISTRATION_NUMBER") {
          return res
            .status(400)
            .json({ message: "Invalid registration number" });
        }

        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "INVALID_CURRENT_SEMESTER") {
          return res.status(400).json({ message: "Invalid current semester" });
        }

        if (error.message === "EMAIL_ALREADY_IN_USE") {
          return res.status(409).json({ message: "Email is already in use" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }

        if (error.message === "STUDENT_REGISTRATION_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Student registration number already exists",
          });
        }
      }

      console.error("create user + student error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
