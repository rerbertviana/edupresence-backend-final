import prisma from "../../prisma/client";
import { LessonStatus } from "@prisma/client";

export class LessonRepository {
  async findAll() {
    return prisma.lesson.findMany({
      orderBy: { date: "desc" },
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async findOpenLessons() {
    return prisma.lesson.findMany({
      where: { status: LessonStatus.OPEN },
      orderBy: { date: "asc" },
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async findOpenLessonsForClassSubjects(classSubjectIds: number[]) {
    return prisma.lesson.findMany({
      where: {
        status: LessonStatus.OPEN,
        classSubjectId: { in: classSubjectIds },
      },
      orderBy: { date: "asc" },
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async findByTeacher(teacherId: number) {
    return prisma.lesson.findMany({
      where: { classSubject: { teacherId } },
      orderBy: { date: "desc" },
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async findByClassSubjectId(classSubjectId: number) {
    return prisma.lesson.findMany({
      where: { classSubjectId },
      orderBy: [{ date: "desc" }, { startTime: "desc" }],
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async findUpcomingByClassSubjectId(classSubjectId: number, fromDate: Date) {
    return prisma.lesson.findMany({
      where: {
        classSubjectId,
        date: { gte: fromDate },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async findById(id: number) {
    return prisma.lesson.findUnique({
      where: { id },
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async create(data: {
    classSubjectId: number;
    date: Date;
    startTime: Date;
    endTime: Date;
    status: LessonStatus;
  }) {
    return prisma.lesson.create({
      data,
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async update(
    id: number,
    data: Partial<{
      classSubjectId: number;
      date: Date;
      startTime: Date;
      endTime: Date;
      status: LessonStatus;
    }>,
  ) {
    return prisma.lesson.update({
      where: { id },
      data,
      include: {
        classSubject: {
          include: {
            class: { include: { course: true } },
            subject: true,
            teacher: { include: { user: true } },
          },
        },
        attendanceRecords: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.lesson.delete({ where: { id } });
  }
}
