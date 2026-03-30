import type { Request, Response } from "express";
import prisma from "../../prisma/client";
import { ReportService } from "./report.service";

type AuthUser = {
  userId: number;
  role: "ADMIN" | "TEACHER" | "STUDENT" | string;
};

function parseOnlyClosed(req: Request): boolean {
  const v = req.query.onlyClosed;
  if (v === undefined) return true;
  return String(v) === "true";
}

function parseLimit(req: Request, fallback = 10) {
  const raw = req.query.limit;
  const n = raw === undefined ? fallback : Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(Math.floor(n), 50);
}

async function getStudentIdFromLoggedUser(req: Request): Promise<number> {
  const user = (req as any).user as AuthUser | undefined;
  if (!user) throw new Error("UNAUTHORIZED");

  const student = await prisma.student.findUnique({
    where: { id: user.userId },
    select: { id: true },
  });

  if (!student) throw new Error("STUDENT_NOT_FOUND_FOR_USER");
  return student.id;
}

async function getTeacherIdFromLoggedUser(req: Request): Promise<number> {
  const user = (req as any).user as AuthUser | undefined;
  if (!user) throw new Error("UNAUTHORIZED");

  const teacher = await prisma.teacher.findUnique({
    where: { id: user.userId },
    select: { id: true },
  });

  if (!teacher) throw new Error("TEACHER_NOT_FOUND_FOR_USER");
  return teacher.id;
}

export class ReportController {
  constructor(private reportService = new ReportService()) {}

  async getStudentAttendanceSummary(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      let studentId = Number(req.params.studentId);

      if (authUser.role === "STUDENT") {
        studentId = await getStudentIdFromLoggedUser(req);
      }

      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getStudentAttendanceSummary(
        studentId,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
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
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date filter" });
        }
      }

      console.error("getStudentAttendanceSummary error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getStudentAttendanceTimeSeries(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      let studentId = Number(req.params.studentId);

      if (authUser.role === "STUDENT") {
        studentId = await getStudentIdFromLoggedUser(req);
      }

      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getStudentAttendanceTimeSeries(
        studentId,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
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
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date filter" });
        }
      }

      console.error("getStudentAttendanceTimeSeries error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getClassAttendanceSummary(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      const classId = Number(req.params.classId);
      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getClassAttendanceSummary(
        classId,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_CLASS_ID") {
          return res.status(400).json({ message: "Invalid class id" });
        }
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date filter" });
        }
      }

      console.error("getClassAttendanceSummary error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getTeacherAttendanceSummary(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      let teacherId = Number(req.params.teacherId);

      if (authUser.role === "TEACHER") {
        teacherId = await getTeacherIdFromLoggedUser(req);
      }

      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getTeacherAttendanceSummary(
        teacherId,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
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
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date filter" });
        }
      }

      console.error("getTeacherAttendanceSummary error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getTeacherAttendanceTimeSeries(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      let teacherId = Number(req.params.teacherId);

      if (authUser.role === "TEACHER") {
        teacherId = await getTeacherIdFromLoggedUser(req);
      }

      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getTeacherAttendanceTimeSeries(
        teacherId,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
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
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date filter" });
        }
      }

      console.error("getTeacherAttendanceTimeSeries error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getTeacherTopAbsentStudents(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      let teacherId = Number(req.params.teacherId);

      if (authUser.role === "TEACHER") {
        teacherId = await getTeacherIdFromLoggedUser(req);
      }

      const onlyClosed = parseOnlyClosed(req);
      const limit = parseLimit(req, 10);
      const classId = req.query.classId ? Number(req.query.classId) : undefined;
      const classSubjectId = req.query.classSubjectId
        ? Number(req.query.classSubjectId)
        : undefined;

      const data = await this.reportService.getTeacherTopAbsentStudents(
        teacherId,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
        limit,
        classId,
        classSubjectId,
      );

      return res.json(data);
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
        if (error.message === "INVALID_DATE") {
          return res.status(400).json({ message: "Invalid date filter" });
        }
      }

      console.error("getTeacherTopAbsentStudents error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getAdminOverview(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });

      if (authUser.role !== "ADMIN") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getAdminOverview(
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
    } catch (error: any) {
      if (error instanceof Error && error.message === "INVALID_DATE") {
        return res.status(400).json({ message: "Invalid date filter" });
      }

      console.error("getAdminOverview error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getAdminCourseAttendanceSummary(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });
      if (authUser.role !== "ADMIN") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const onlyClosed = parseOnlyClosed(req);

      const data = await this.reportService.getAdminCourseAttendanceSummary(
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
      );

      return res.json(data);
    } catch (error: any) {
      if (error instanceof Error && error.message === "INVALID_DATE") {
        return res.status(400).json({ message: "Invalid date filter" });
      }

      console.error("getAdminCourseAttendanceSummary error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getAdminLowestAttendanceClasses(req: Request, res: Response) {
    try {
      const authUser = (req as any).user as AuthUser | undefined;
      if (!authUser) return res.status(401).json({ message: "Unauthorized" });
      if (authUser.role !== "ADMIN") {
        return res.status(403).json({ message: "Forbidden" });
      }

      const onlyClosed = parseOnlyClosed(req);
      const limit = parseLimit(req, 5);

      const data = await this.reportService.getAdminLowestAttendanceClasses(
        req.query.from as string | undefined,
        req.query.to as string | undefined,
        onlyClosed,
        limit,
      );

      return res.json(data);
    } catch (error: any) {
      if (error instanceof Error && error.message === "INVALID_DATE") {
        return res.status(400).json({ message: "Invalid date filter" });
      }

      console.error("getAdminLowestAttendanceClasses error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
