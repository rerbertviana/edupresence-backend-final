import { Request, Response } from "express";
import prisma from "../../prisma/client";
import { ClassSubjectService } from "./classSubject.service";

type AuthUser = {
  userId: number;
  role: string;
};

async function getLoggedTeacherId(req: Request): Promise<number> {
  const user = (req as any).user as AuthUser | undefined;

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  const teacher = await prisma.teacher.findFirst({
    where: {
      id: user.userId,
    },
  });

  if (!teacher) {
    throw new Error("TEACHER_NOT_FOUND_FOR_USER");
  }

  return teacher.id;
}

export class ClassSubjectController {
  constructor(private classSubjectService = new ClassSubjectService()) {}

  async getAll(req: Request, res: Response) {
    try {
      const courseIdRaw = req.query.courseId as string | undefined;

      if (courseIdRaw !== undefined) {
        const numericCourseId = Number(courseIdRaw);

        const classSubjects =
          await this.classSubjectService.getClassSubjectsByCourseId(
            numericCourseId,
          );

        return res.json(classSubjects);
      }

      const classSubjects =
        await this.classSubjectService.getAllClassSubjects();
      return res.json(classSubjects);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_COURSE_ID") {
          return res.status(400).json({ message: "Invalid course id" });
        }

        if (error.message === "COURSE_NOT_FOUND") {
          return res.status(404).json({ message: "Course not found" });
        }
      }

      console.error("Error fetching class-subjects:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid class-subject id" });
      }

      const classSubject =
        await this.classSubjectService.getClassSubjectById(id);
      return res.json(classSubject);
    } catch (error: any) {
      if (
        error instanceof Error &&
        error.message === "CLASS_SUBJECT_NOT_FOUND"
      ) {
        return res.status(404).json({ message: "Class-subject not found" });
      }

      console.error("Error fetching class-subject:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getByLoggedTeacher(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (authUser.role !== "TEACHER") {
        return res.status(403).json({
          message: "Only teachers can view their class-subjects",
        });
      }

      const teacherId = await getLoggedTeacherId(req);

      const classSubjects =
        await this.classSubjectService.getClassSubjectsByTeacher(teacherId);

      return res.json(classSubjects);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "TEACHER_NOT_FOUND_FOR_USER"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (error.message === "INVALID_TEACHER_ID") {
          return res.status(400).json({ message: "Invalid teacher id" });
        }

        if (error.message === "TEACHER_NOT_FOUND") {
          return res.status(404).json({ message: "Teacher not found" });
        }
      }

      console.error("Error fetching teacher class-subjects:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { classId, subjectId, teacherId } = req.body;

      const numericClassId = Number(classId);
      const numericSubjectId = Number(subjectId);
      const numericTeacherId = Number(teacherId);

      const classSubject = await this.classSubjectService.createClassSubject(
        numericClassId,
        numericSubjectId,
        numericTeacherId,
      );

      return res.status(201).json(classSubject);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_CLASS_ID") {
          return res.status(400).json({ message: "Invalid class id" });
        }

        if (error.message === "INVALID_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid subject id" });
        }

        if (error.message === "INVALID_TEACHER_ID") {
          return res.status(400).json({ message: "Invalid teacher id" });
        }

        if (error.message === "CLASS_NOT_FOUND") {
          return res.status(404).json({ message: "Class not found" });
        }

        if (error.message === "SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Subject not found" });
        }

        if (error.message === "TEACHER_NOT_FOUND") {
          return res.status(404).json({ message: "Teacher not found" });
        }

        if (error.message === "CLASS_SUBJECT_ALREADY_EXISTS") {
          return res.status(409).json({
            message:
              "This combination of class, subject and teacher already exists",
          });
        }
      }

      console.error("Error creating class-subject:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { classId, subjectId, teacherId } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid class-subject id" });
      }

      const numericClassId = Number(classId);
      const numericSubjectId = Number(subjectId);
      const numericTeacherId = Number(teacherId);

      const classSubject = await this.classSubjectService.updateClassSubject(
        id,
        numericClassId,
        numericSubjectId,
        numericTeacherId,
      );

      return res.json(classSubject);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_CLASS_ID") {
          return res.status(400).json({ message: "Invalid class id" });
        }

        if (error.message === "INVALID_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid subject id" });
        }

        if (error.message === "INVALID_TEACHER_ID") {
          return res.status(400).json({ message: "Invalid teacher id" });
        }

        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Class-subject not found" });
        }

        if (error.message === "CLASS_NOT_FOUND") {
          return res.status(404).json({ message: "Class not found" });
        }

        if (error.message === "SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Subject not found" });
        }

        if (error.message === "TEACHER_NOT_FOUND") {
          return res.status(404).json({ message: "Teacher not found" });
        }

        if (error.message === "CLASS_SUBJECT_ALREADY_EXISTS") {
          return res.status(409).json({
            message:
              "This combination of class, subject and teacher already exists",
          });
        }
      }

      console.error("Error updating class-subject:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid class-subject id" });
      }

      await this.classSubjectService.deleteClassSubject(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Class-subject not found" });
        }

        if (error.message === "CLASS_SUBJECT_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete class-subject because there are lessons linked to it.",
          });
        }
      }

      console.error("Error deleting class-subject:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
