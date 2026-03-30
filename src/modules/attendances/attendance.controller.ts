import { Request, Response } from "express";
import prisma from "../../prisma/client";
import { AttendanceService } from "./attendance.service";
import { AttendanceRecordType } from "@prisma/client";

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

export class AttendanceController {
  constructor(private attendanceService = new AttendanceService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const attendances = await this.attendanceService.getAllAttendances();
      return res.json(attendances);
    } catch (error) {
      console.error("Error fetching attendances:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid attendance id" });
      }

      const attendance = await this.attendanceService.getAttendanceById(id);
      return res.json(attendance);
    } catch (error: any) {
      if (error instanceof Error && error.message === "ATTENDANCE_NOT_FOUND") {
        return res.status(404).json({ message: "Attendance not found" });
      }

      console.error("Error fetching attendance:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const {
        studentId,
        lessonId,
        recordType,
        status,
        deviceId,
      }: {
        studentId?: number;
        lessonId: number;
        recordType: string;
        status?: string;
        deviceId?: string | null;
      } = req.body;

      const numericLessonId = Number(lessonId);

      if (isNaN(numericLessonId)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      let numericStudentId: number;

      if (recordType === AttendanceRecordType.CHECKIN) {
        if (authUser.role !== "STUDENT") {
          return res.status(403).json({
            message: "Only students can perform check-in attendance records",
          });
        }

        numericStudentId = await getLoggedStudentId(req);
      } else {
        if (authUser.role !== "TEACHER" && authUser.role !== "ADMIN") {
          return res.status(403).json({
            message:
              "Only teachers or admins can create manual attendance records",
          });
        }

        numericStudentId = Number(studentId);
        if (isNaN(numericStudentId)) {
          return res.status(400).json({ message: "Invalid student id" });
        }

        if (!recordType) {
          return res.status(400).json({ message: "recordType is required" });
        }
      }

      const attendance = await this.attendanceService.createOrUpdateAttendance(
        numericStudentId,
        numericLessonId,
        recordType,
        status,
        deviceId,
      );

      return res.status(201).json(attendance);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "STUDENT_NOT_FOUND_FOR_USER" ||
          error.message === "TEACHER_NOT_FOUND_FOR_USER"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }

        if (error.message === "INVALID_LESSON_ID") {
          return res.status(400).json({ message: "Invalid lesson id" });
        }

        if (error.message === "INVALID_RECORD_TYPE") {
          return res.status(400).json({ message: "Invalid record type" });
        }

        if (error.message === "INVALID_STATUS") {
          return res.status(400).json({ message: "Invalid status" });
        }

        if (error.message === "STUDENT_NOT_FOUND") {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "LESSON_NOT_FOUND") {
          return res.status(404).json({ message: "Lesson not found" });
        }

        if (error.message === "STUDENT_NOT_ENROLLED_IN_CLASS") {
          return res.status(400).json({
            message: "Student is not enrolled in the class for this lesson",
          });
        }

        if (error.message === "INVALID_DEVICE_FOR_STUDENT") {
          return res.status(400).json({
            message: "The provided device is not linked to this student",
          });
        }

        if (error.message === "ATTENDANCE_ALREADY_EXISTS") {
          return res.status(409).json({
            message: "Attendance record already exists for this student/lesson",
          });
        }

        if (error.message === "LESSON_NOT_OPEN_FOR_CHECKIN") {
          return res.status(400).json({
            message: "Esta aula não está aberta para check-in.",
          });
        }
      }

      console.error("Error creating attendance:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { status } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid attendance id" });
      }

      const attendance = await this.attendanceService.updateAttendance(
        id,
        status,
      );
      return res.json(attendance);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_STATUS") {
          return res.status(400).json({ message: "Invalid status" });
        }

        if (error.message === "ATTENDANCE_NOT_FOUND") {
          return res.status(404).json({ message: "Attendance not found" });
        }
      }

      console.error("Error updating attendance:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid attendance id" });
      }

      await this.attendanceService.deleteAttendance(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "ATTENDANCE_NOT_FOUND") {
          return res.status(404).json({ message: "Attendance not found" });
        }

        if (error.message === "ATTENDANCE_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete attendance because there is a justification linked to it.",
          });
        }
      }

      console.error("Error deleting attendance:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getPending(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (authUser.role === "ADMIN") {
        const pending = await this.attendanceService.getAllPendingAttendances();
        return res.json(pending);
      }

      if (authUser.role === "TEACHER") {
        const teacherId = await getLoggedTeacherId(req);
        const pending =
          await this.attendanceService.getPendingByTeacher(teacherId);
        return res.json(pending);
      }

      return res.status(403).json({
        message: "Only admins and teachers can view pending attendances",
      });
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

      console.error("Error fetching pending attendances:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getByStudent(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      let studentId: number;

      if (authUser.role === "STUDENT") {
        studentId = await getLoggedStudentId(req);
      } else {
        studentId = Number(req.params.studentId);

        if (isNaN(studentId)) {
          return res.status(400).json({ message: "Invalid student id" });
        }
      }

      const classIdParam = req.query.classId as string | undefined;
      const from = req.query.from as string | undefined;
      const to = req.query.to as string | undefined;

      const classId = classIdParam ? Number(classIdParam) : undefined;

      const attendances = await this.attendanceService.getStudentAttendances(
        studentId,
        classId,
        from,
        to,
      );

      return res.json(attendances);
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

        if (error.message === "INVALID_FROM_DATE") {
          return res.status(400).json({ message: "Invalid from date" });
        }

        if (error.message === "INVALID_TO_DATE") {
          return res.status(400).json({ message: "Invalid to date" });
        }
      }

      console.error("Error fetching student attendances:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getByLesson(req: Request, res: Response) {
    try {
      const lessonId = Number(req.params.lessonId);

      if (isNaN(lessonId)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      const attendances =
        await this.attendanceService.getLessonAttendances(lessonId);
      return res.json(attendances);
    } catch (error: any) {
      if (error instanceof Error && error.message === "INVALID_LESSON_ID") {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      console.error("Error fetching lesson attendances:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getTeacherStudents(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (authUser.role !== "TEACHER") {
        return res.status(403).json({
          message: "Only teachers can view their students",
        });
      }

      const teacherId = await getLoggedTeacherId(req);
      const students =
        await this.attendanceService.getTeacherStudents(teacherId);

      return res.json(students);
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

      console.error("Error fetching teacher students:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getTeacherLessons(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (authUser.role !== "TEACHER") {
        return res.status(403).json({
          message: "Only teachers can view their lessons",
        });
      }

      const teacherId = await getLoggedTeacherId(req);
      const lessons = await this.attendanceService.getTeacherLessons(teacherId);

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

  async getTeacherAttendances(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (authUser.role !== "TEACHER") {
        return res.status(403).json({
          message: "Only teachers can view their attendances",
        });
      }

      const teacherId = await getLoggedTeacherId(req);
      const attendances =
        await this.attendanceService.getTeacherAttendances(teacherId);

      return res.json(attendances);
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

      console.error("Error fetching teacher attendances:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getTeacherLessonAttendances(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;

      if (!authUser) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (authUser.role !== "TEACHER") {
        return res.status(403).json({
          message: "Only teachers can view attendances for their lessons",
        });
      }

      const teacherId = await getLoggedTeacherId(req);
      const lessonId = Number(req.params.lessonId);

      if (isNaN(lessonId)) {
        return res.status(400).json({ message: "Invalid lesson id" });
      }

      const attendances =
        await this.attendanceService.getTeacherLessonAttendances(
          teacherId,
          lessonId,
        );

      return res.json(attendances);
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

        if (error.message === "INVALID_LESSON_ID") {
          return res.status(400).json({ message: "Invalid lesson id" });
        }

        if (error.message === "LESSON_NOT_FOUND_FOR_TEACHER") {
          return res.status(404).json({
            message: "Lesson not found for this teacher",
          });
        }
      }

      console.error("Error fetching teacher lesson attendances:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
