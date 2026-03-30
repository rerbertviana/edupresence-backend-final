import prisma from "../../prisma/client";
import { AttendanceRecordType, AttendanceStatus } from "@prisma/client";

export class AttendanceRepository {
  async findAll() {
    return prisma.attendance.findMany({
      orderBy: { recordTime: "desc" },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async findById(id: number) {
    return prisma.attendance.findUnique({
      where: { id },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async findByStudentAndLesson(studentId: number, lessonId: number) {
    return prisma.attendance.findUnique({
      where: {
        studentId_lessonId: { studentId, lessonId },
      },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async create(
    studentId: number,
    lessonId: number,
    recordType: AttendanceRecordType,
    status: AttendanceStatus,
    deviceId: string | null
  ) {
    return prisma.attendance.create({
      data: { studentId, lessonId, recordType, status, deviceId },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async updateById(
    id: number,
    data: {
      status?: AttendanceStatus;
      recordType?: AttendanceRecordType;
      recordTime?: Date;
      deviceId?: string | null;
    }
  ) {
    return prisma.attendance.update({
      where: { id },
      data,
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async update(
    id: number,
    data: {
      status: AttendanceStatus;
      recordType?: AttendanceRecordType;
    }
  ) {
    return prisma.attendance.update({
      where: { id },
      data,
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.attendance.delete({ where: { id } });
  }

  async findPendingByTeacher(teacherId: number) {
    return prisma.attendance.findMany({
      where: {
        status: AttendanceStatus.PENDING,
        recordType: AttendanceRecordType.CHECKIN,
        lesson: { classSubject: { teacherId } },
      },
      orderBy: { recordTime: "desc" },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async findByStudentWithFilters(
    studentId: number,
    classId?: number,
    from?: Date,
    to?: Date
  ) {
    const where: any = { studentId };

    if (classId) {
      where.lesson = { classSubject: { classId } };
    }

    if (from || to) {
      where.recordTime = {};
      if (from) where.recordTime.gte = from;
      if (to) where.recordTime.lte = to;
    }

    return prisma.attendance.findMany({
      where,
      orderBy: { recordTime: "desc" },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }

  async findByLesson(lessonId: number) {
    return prisma.attendance.findMany({
      where: { lessonId },
      orderBy: { studentId: "asc" },
      include: {
        student: { include: { user: true, course: true } },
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
        justification: true,
      },
    });
  }
}
