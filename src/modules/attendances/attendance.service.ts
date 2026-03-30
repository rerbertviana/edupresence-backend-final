import {
  AttendanceRecordType,
  AttendanceStatus,
  LessonStatus,
} from "@prisma/client";
import prisma from "../../prisma/client";
import { AttendanceRepository } from "./attendance.repository";

export class AttendanceService {
  constructor(private attendanceRepository = new AttendanceRepository()) {}

  async getAllAttendances() {
    return this.attendanceRepository.findAll();
  }

  async getAttendanceById(id: number) {
    const attendance = await this.attendanceRepository.findById(id);
    if (!attendance) throw new Error("ATTENDANCE_NOT_FOUND");
    return attendance;
  }

  async createOrUpdateAttendance(
    studentId: number,
    lessonId: number,
    recordType: string,
    status: string | undefined,
    deviceId?: string | null,
  ) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    if (!lessonId || isNaN(lessonId) || lessonId <= 0) {
      throw new Error("INVALID_LESSON_ID");
    }

    const validRecordTypes = Object.values(AttendanceRecordType);
    const recordTypeEnum = recordType as AttendanceRecordType;

    if (!validRecordTypes.includes(recordTypeEnum)) {
      throw new Error("INVALID_RECORD_TYPE");
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new Error("STUDENT_NOT_FOUND");

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { classSubject: true },
    });

    if (!lesson) throw new Error("LESSON_NOT_FOUND");

    const classSubjectId = lesson.classSubjectId;

    const enrollment = await prisma.studentEnrollment.findUnique({
      where: {
        studentId_classSubjectId: { studentId, classSubjectId },
      },
    });

    if (!enrollment) throw new Error("STUDENT_NOT_ENROLLED_IN_CLASS");

    let normalizedDeviceId: string | null = null;

    if (deviceId !== undefined && deviceId !== null) {
      const trimmed = deviceId.trim();
      if (trimmed.length > 0) {
        const device = await prisma.studentDevice.findUnique({
          where: {
            studentId_deviceHash: { studentId, deviceHash: trimmed },
          },
        });

        if (!device) throw new Error("INVALID_DEVICE_FOR_STUDENT");
        normalizedDeviceId = trimmed;
      }
    }

    const existing = await this.attendanceRepository.findByStudentAndLesson(
      studentId,
      lessonId,
    );

    if (recordTypeEnum === AttendanceRecordType.CHECKIN) {
      if (lesson.status !== LessonStatus.OPEN) {
        throw new Error("LESSON_NOT_OPEN_FOR_CHECKIN");
      }

      if (!existing) {
        return this.attendanceRepository.create(
          studentId,
          lessonId,
          AttendanceRecordType.CHECKIN,
          AttendanceStatus.PENDING,
          normalizedDeviceId,
        );
      }

      if (existing.status !== AttendanceStatus.ABSENT) {
        throw new Error("ATTENDANCE_ALREADY_EXISTS");
      }

      return this.attendanceRepository.updateById(existing.id, {
        status: AttendanceStatus.PENDING,
        recordType: AttendanceRecordType.CHECKIN,
        recordTime: new Date(),
        deviceId: normalizedDeviceId,
      });
    }

    const validStatuses = Object.values(AttendanceStatus);
    const statusEnum = status as AttendanceStatus;

    if (!statusEnum || !validStatuses.includes(statusEnum)) {
      throw new Error("INVALID_STATUS");
    }

    if (!existing) {
      return this.attendanceRepository.create(
        studentId,
        lessonId,
        AttendanceRecordType.MANUAL,
        statusEnum,
        normalizedDeviceId,
      );
    }

    return this.attendanceRepository.updateById(existing.id, {
      status: statusEnum,
      recordType: AttendanceRecordType.MANUAL,
      recordTime: new Date(),
      deviceId: normalizedDeviceId,
    });
  }

  async updateAttendance(id: number, status: string) {
    const validStatuses = Object.values(AttendanceStatus);
    const statusEnum = status as AttendanceStatus;

    if (!validStatuses.includes(statusEnum)) {
      throw new Error("INVALID_STATUS");
    }

    const existing = await this.getAttendanceById(id);

    let recordTypeUpdate: AttendanceRecordType | undefined = undefined;

    if (existing.recordType === AttendanceRecordType.CHECKIN) {
      recordTypeUpdate = AttendanceRecordType.MANUAL;
    }

    return this.attendanceRepository.update(id, {
      status: statusEnum,
      recordType: recordTypeUpdate,
    });
  }

  async deleteAttendance(id: number) {
    await this.getAttendanceById(id);

    try {
      await this.attendanceRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("ATTENDANCE_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }

  async getPendingByTeacher(teacherId: number) {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    return this.attendanceRepository.findPendingByTeacher(teacherId);
  }

  async getAllPendingAttendances() {
    const attendances = await this.attendanceRepository.findAll();

    return attendances.filter(
      (a: any) =>
        a.status === AttendanceStatus.PENDING &&
        a.recordType === AttendanceRecordType.CHECKIN,
    );
  }

  async getStudentAttendances(
    studentId: number,
    classId?: number,
    from?: string,
    to?: string,
  ) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    let fromDate: Date | undefined;
    let toDate: Date | undefined;

    if (from) {
      if (isNaN(Date.parse(from))) throw new Error("INVALID_FROM_DATE");
      fromDate = new Date(from);
    }

    if (to) {
      if (isNaN(Date.parse(to))) throw new Error("INVALID_TO_DATE");
      toDate = new Date(to);
    }

    return this.attendanceRepository.findByStudentWithFilters(
      studentId,
      classId && !isNaN(classId) ? classId : undefined,
      fromDate,
      toDate,
    );
  }

  async getLessonAttendances(lessonId: number) {
    if (!lessonId || isNaN(lessonId) || lessonId <= 0) {
      throw new Error("INVALID_LESSON_ID");
    }

    return this.attendanceRepository.findByLesson(lessonId);
  }

  async getTeacherStudents(teacherId: number) {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    const classSubjects = await prisma.classSubject.findMany({
      where: { teacherId },
      select: { id: true },
    });

    const classSubjectIds = classSubjects.map((cs) => cs.id);
    if (classSubjectIds.length === 0) return [];

    const enrollments = await prisma.studentEnrollment.findMany({
      where: { classSubjectId: { in: classSubjectIds } },
      select: { studentId: true },
    });

    const studentIds = [...new Set(enrollments.map((e) => e.studentId))];
    if (studentIds.length === 0) return [];

    return prisma.student.findMany({
      where: { id: { in: studentIds } },
      include: { user: true, course: true },
    });
  }

  async getTeacherLessons(teacherId: number) {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    return prisma.lesson.findMany({
      where: { classSubject: { teacherId } },
      include: { classSubject: true },
      orderBy: { date: "asc" },
    });
  }

  async getTeacherAttendances(teacherId: number) {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    return prisma.attendance.findMany({
      where: { lesson: { classSubject: { teacherId } } },
      orderBy: { lessonId: "asc" },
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

  async getTeacherLessonAttendances(teacherId: number, lessonId: number) {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    if (!lessonId || isNaN(lessonId) || lessonId <= 0) {
      throw new Error("INVALID_LESSON_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });
    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    const lesson = await prisma.lesson.findFirst({
      where: { id: lessonId, classSubject: { teacherId } },
    });

    if (!lesson) throw new Error("LESSON_NOT_FOUND_FOR_TEACHER");

    return prisma.attendance.findMany({
      where: { lessonId: lesson.id },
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
      orderBy: { studentId: "asc" },
    });
  }
}
