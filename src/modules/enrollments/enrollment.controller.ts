import { Request, Response } from "express";
import { EnrollmentService } from "./enrollment.service";

export class EnrollmentController {
  constructor(private enrollmentService = new EnrollmentService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const enrollments = await this.enrollmentService.getAllEnrollments();
      return res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid enrollment id" });
      }

      const enrollment = await this.enrollmentService.getEnrollmentById(id);
      return res.json(enrollment);
    } catch (error: any) {
      if (error instanceof Error && error.message === "ENROLLMENT_NOT_FOUND") {
        return res.status(404).json({ message: "Enrollment not found" });
      }

      console.error("Error fetching enrollment:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { studentId, classSubjectId } = req.body;

      const numericStudentId = Number(studentId);
      const numericClassSubjectId = Number(classSubjectId);

      const enrollment = await this.enrollmentService.createEnrollment(
        numericStudentId,
        numericClassSubjectId,
      );

      return res.status(201).json(enrollment);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }

        if (error.message === "INVALID_CLASS_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid class-subject id" });
        }

        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Class-subject not found" });
        }

        if (error.message === "ENROLLMENT_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Student is already enrolled in this class-subject",
          });
        }

        if (error.message === "STUDENT_COURSE_MISMATCH") {
          return res.status(400).json({
            message:
              "Student cannot be enrolled because the class-subject belongs to a different course",
          });
        }
      }

      console.error("Error creating enrollment:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { studentId, classSubjectId } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid enrollment id" });
      }

      const numericStudentId = Number(studentId);
      const numericClassSubjectId = Number(classSubjectId);

      const enrollment = await this.enrollmentService.updateEnrollment(
        id,
        numericStudentId,
        numericClassSubjectId,
      );

      return res.json(enrollment);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }

        if (error.message === "INVALID_CLASS_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid class-subject id" });
        }

        if (error.message === "ENROLLMENT_NOT_FOUND") {
          return res.status(404).json({ message: "Enrollment not found" });
        }

        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Class-subject not found" });
        }

        if (error.message === "ENROLLMENT_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Student is already enrolled in this class-subject",
          });
        }

        if (error.message === "STUDENT_COURSE_MISMATCH") {
          return res.status(400).json({
            message:
              "Student cannot be enrolled because the class-subject belongs to a different course",
          });
        }
      }

      console.error("Error updating enrollment:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid enrollment id" });
      }

      await this.enrollmentService.deleteEnrollment(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "ENROLLMENT_NOT_FOUND") {
          return res.status(404).json({ message: "Enrollment not found" });
        }

        if (error.message === "ENROLLMENT_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete enrollment because there are related attendance records linked to it.",
          });
        }
      }

      console.error("Error deleting enrollment:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
