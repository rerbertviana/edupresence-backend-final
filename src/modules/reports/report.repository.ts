import prisma from "../../prisma/client";
import { LessonStatus } from "@prisma/client";

function endOfToday(): Date {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

export class ReportRepository {
  async getAttendancesByStudent(
    studentId: number,
    from?: Date,
    to?: Date,
    onlyClosed: boolean = true,
  ) {
    const where: any = { studentId };
    where.lesson = where.lesson ?? {};

    if (onlyClosed) {
      where.lesson.status = LessonStatus.CLOSED;
      where.lesson.date = { ...(where.lesson.date ?? {}), lte: endOfToday() };
    }

    if (from || to) {
      where.lesson.date = { ...(where.lesson.date ?? {}) } as any;
      if (from) where.lesson.date.gte = from;
      if (to) where.lesson.date.lte = to;
    }

    return prisma.attendance.findMany({
      where,
      orderBy: { recordTime: "desc" },
      include: {
        student: {
          include: {
            user: true,
            course: true,
          },
        },
        lesson: {
          include: {
            classSubject: {
              include: {
                class: { include: { course: true } },
                subject: true,
                teacher: { include: { user: true } },
              },
            },
          },
        },
      },
    });
  }

  async getAttendancesByClass(
    classId: number,
    from?: Date,
    to?: Date,
    onlyClosed: boolean = true,
  ) {
    const where: any = {
      lesson: { classSubject: { classId } },
    };
    where.lesson = where.lesson ?? {};

    if (onlyClosed) {
      where.lesson.status = LessonStatus.CLOSED;
      where.lesson.date = { ...(where.lesson.date ?? {}), lte: endOfToday() };
    }

    if (from || to) {
      where.lesson.date = { ...(where.lesson.date ?? {}) } as any;
      if (from) where.lesson.date.gte = from;
      if (to) where.lesson.date.lte = to;
    }

    return prisma.attendance.findMany({
      where,
      orderBy: { recordTime: "desc" },
      include: {
        student: {
          include: {
            user: true,
            course: true,
          },
        },
        lesson: {
          include: {
            classSubject: {
              include: {
                class: { include: { course: true } },
                subject: true,
                teacher: { include: { user: true } },
              },
            },
          },
        },
      },
    });
  }

  async getAttendancesByTeacher(
    teacherId: number,
    from?: Date,
    to?: Date,
    onlyClosed: boolean = true,
  ) {
    const where: any = {
      lesson: { classSubject: { teacherId } },
    };
    where.lesson = where.lesson ?? {};

    if (onlyClosed) {
      where.lesson.status = LessonStatus.CLOSED;
      where.lesson.date = { ...(where.lesson.date ?? {}), lte: endOfToday() };
    }

    if (from || to) {
      where.lesson.date = { ...(where.lesson.date ?? {}) } as any;
      if (from) where.lesson.date.gte = from;
      if (to) where.lesson.date.lte = to;
    }

    return prisma.attendance.findMany({
      where,
      orderBy: { recordTime: "desc" },
      include: {
        student: {
          include: {
            user: true,
            course: true,
          },
        },
        lesson: {
          include: {
            classSubject: {
              include: {
                class: { include: { course: true } },
                subject: true,
                teacher: { include: { user: true } },
              },
            },
          },
        },
      },
    });
  }

  async getAttendancesForAdmin(
    from?: Date,
    to?: Date,
    onlyClosed: boolean = true,
  ) {
    const where: any = {};
    where.lesson = where.lesson ?? {};

    if (onlyClosed) {
      where.lesson.status = LessonStatus.CLOSED;
      where.lesson.date = { ...(where.lesson.date ?? {}), lte: endOfToday() };
    }

    if (from || to) {
      where.lesson.date = { ...(where.lesson.date ?? {}) } as any;
      if (from) where.lesson.date.gte = from;
      if (to) where.lesson.date.lte = to;
    }

    return prisma.attendance.findMany({
      where,
      orderBy: { recordTime: "desc" },
      include: {
        student: {
          include: {
            user: true,
            course: true,
          },
        },
        lesson: {
          include: {
            classSubject: {
              include: {
                class: { include: { course: true } },
                subject: true,
                teacher: { include: { user: true } },
              },
            },
          },
        },
      },
    });
  }
}
