import { Request, Response } from "express";
import prisma from "../../prisma/client";
import { LessonService } from "./lesson.service";

type AuthUser = {
  userId: number;
  role: string;
};

async function getLoggedStudentId(req: Request): Promise<number> {
  const user = (req as any).user as AuthUser | undefined;
  if (!user) throw new Error("UNAUTHORIZED");

  const student = await prisma.student.findFirst({
    where: { user: { id: user.userId } },
    select: { id: true },
  });

  if (!student) throw new Error("STUDENT_NOT_FOUND_FOR_USER");
  return student.id;
}

async function getLoggedTeacherId(req: Request): Promise<number> {
  const user = (req as any).user as AuthUser | undefined;
  if (!user) throw new Error("UNAUTHORIZED");

  const teacher = await prisma.teacher.findFirst({
    where: { user: { id: user.userId } },
    select: { id: true },
  });

  if (!teacher) throw new Error("TEACHER_NOT_FOUND_FOR_USER");
  return teacher.id;
}

export class LessonController {
  constructor(private lessonService = new LessonService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const lessons = await this.lessonService.getAllLessons();
      return res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getOpen(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "STUDENT") {
        return res.status(403).json({
          message: "Only students can view open lessons for check-in",
        });
      }

      const studentId = await getLoggedStudentId(req);
      const lessons =
        await this.lessonService.getOpenLessonsForStudent(studentId);
      return res.json(lessons);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "STUDENT_NOT_FOUND_FOR_USER"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }

        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }
      }

      console.error("Error fetching open lessons:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getByTeacher(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "TEACHER") {
        return res.status(403).json({
          message: "Only teachers can view their lessons",
        });
      }

      const teacherId = await getLoggedTeacherId(req);
      const lessons = await this.lessonService.getLessonsByTeacher(teacherId);
      return res.json(lessons);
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

      console.error("Error fetching teacher lessons:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getByClassSubjectId(req: Request, res: Response) {
    try {
      const classSubjectId = Number(req.params.classSubjectId);
      if (isNaN(classSubjectId)) {
        return res.status(400).json({ message: "Invalid classSubject id" });
      }

      const lessons =
        await this.lessonService.getLessonsByClassSubjectId(classSubjectId);
      return res.json(lessons);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_CLASS_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid classSubject id" });
        }

        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "ClassSubject not found" });
        }
      }

      console.error("Error fetching lessons by classSubject:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getUpcomingByClassSubjectId(req: Request, res: Response) {
    try {
      const classSubjectId = Number(req.params.classSubjectId);
      if (isNaN(classSubjectId)) {
        return res.status(400).json({ message: "Invalid classSubject id" });
      }

      const lessons =
        await this.lessonService.getUpcomingLessonsByClassSubjectId(
          classSubjectId,
        );

      return res.json(lessons);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_CLASS_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid classSubject id" });
        }

        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "ClassSubject not found" });
        }
      }

      console.error("Error fetching upcoming lessons by classSubject:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getStudentsByLesson(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "TEACHER" && authUser.role !== "ADMIN") {
        return res.status(403).json({
          message: "Only teachers or admins can view lesson students",
        });
      }

      const lessonId = Number(req.params.lessonId);
      if (isNaN(lessonId)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      const teacherId =
        authUser.role === "TEACHER" ? await getLoggedTeacherId(req) : null;

      const students = await this.lessonService.getStudentsByLessonId(
        lessonId,
        teacherId,
      );

      return res.json(students);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "TEACHER_NOT_FOUND_FOR_USER"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (error.message === "INVALID_LESSON_ID") {
          return res.status(400).json({ message: "Invalid lesson id" });
        }

        if (error.message === "LESSON_NOT_FOUND") {
          return res.status(404).json({ message: "Lesson not found" });
        }

        if (error.message === "LESSON_NOT_FOUND_FOR_TEACHER") {
          return res.status(404).json({
            message: "Lesson not found for this teacher",
          });
        }
      }

      console.error("Error fetching lesson students:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      const lesson = await this.lessonService.getLessonById(id);
      return res.json(lesson);
    } catch (error: any) {
      if (error instanceof Error && error.message === "LESSON_NOT_FOUND") {
        return res.status(404).json({ message: "Lesson not found" });
      }

      console.error("Error fetching lesson:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "TEACHER" && authUser.role !== "ADMIN") {
        return res
          .status(403)
          .json({ message: "Only teachers or admins can create lessons" });
      }

      const { classSubjectId, date, startTime, endTime, status } = req.body;

      const lesson = await this.lessonService.createLesson({
        classSubjectId: Number(classSubjectId),
        date,
        startTime,
        endTime,
        status,
      });

      return res.status(201).json(lesson);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_CLASS_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid classSubject id" });
        }
        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "ClassSubject not found" });
        }
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date" });
        }
        if (error.message === "INVALID_START_TIME") {
          return res.status(400).json({ message: "Invalid start time" });
        }
        if (error.message === "INVALID_END_TIME") {
          return res.status(400).json({ message: "Invalid end time" });
        }
        if (error.message === "END_TIME_BEFORE_START_TIME") {
          return res
            .status(400)
            .json({ message: "Lesson end time must be after start time" });
        }
        if (error.message === "INVALID_STATUS") {
          return res.status(400).json({ message: "Invalid status" });
        }
        if (error.message === "LESSON_SCHEDULE_ALREADY_EXISTS") {
          return res.status(409).json({
            message:
              "A lesson already exists for this class on the same date and time",
          });
        }
      }

      console.error("Error creating lesson:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "TEACHER" && authUser.role !== "ADMIN") {
        return res.status(403).json({
          message: "Only teachers or admins can update lessons",
        });
      }

      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      const { classSubjectId, date, startTime, endTime, status } = req.body;

      const lesson = await this.lessonService.updateLesson(id, {
        classSubjectId:
          classSubjectId !== undefined ? Number(classSubjectId) : undefined,
        date,
        startTime,
        endTime,
        status,
      });

      return res.json(lesson);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "LESSON_NOT_FOUND") {
          return res.status(404).json({ message: "Lesson not found" });
        }
        if (error.message === "INVALID_CLASS_SUBJECT_ID") {
          return res.status(400).json({ message: "Invalid classSubject id" });
        }
        if (error.message === "CLASS_SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "ClassSubject not found" });
        }
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date" });
        }
        if (error.message === "INVALID_START_TIME") {
          return res.status(400).json({ message: "Invalid start time" });
        }
        if (error.message === "INVALID_END_TIME") {
          return res.status(400).json({ message: "Invalid end time" });
        }
        if (error.message === "END_TIME_BEFORE_START_TIME") {
          return res
            .status(400)
            .json({ message: "Lesson end time must be after start time" });
        }
        if (error.message === "INVALID_STATUS") {
          return res.status(400).json({ message: "Invalid status" });
        }
        if (error.message === "CANNOT_REOPEN_PAST_LESSON") {
          return res.status(409).json({
            message:
              "Cannot reopen a lesson whose date/time has already passed",
          });
        }
        if (error.message === "LESSON_SCHEDULE_ALREADY_EXISTS") {
          return res.status(409).json({
            message:
              "A lesson already exists for this class on the same date and time",
          });
        }
      }

      console.error("Error updating lesson:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "TEACHER" && authUser.role !== "ADMIN") {
        return res.status(403).json({
          message: "Only teachers or admins can delete lessons",
        });
      }

      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      await this.lessonService.deleteLesson(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "LESSON_NOT_FOUND") {
          return res.status(404).json({ message: "Lesson not found" });
        }

        if (error.message === "LESSON_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete lesson because there are attendance records not marked as ABSENT (or there are justifications) linked to it.",
          });
        }
      }

      console.error("Error deleting lesson:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
