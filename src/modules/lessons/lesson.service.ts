import {
  LessonStatus,
  AttendanceStatus,
  AttendanceRecordType,
} from "@prisma/client";
import prisma from "../../prisma/client";
import { LessonRepository } from "./lesson.repository";
import { fromZonedTime, toZonedTime } from "date-fns-tz";

type LessonTimeInput = string;

const APP_TIME_ZONE = "America/Bahia";

export class LessonService {
  constructor(private lessonRepository = new LessonRepository()) {}

  private pad2(n: number) {
    return String(n).padStart(2, "0");
  }

  private isTimeOnly(value: string) {
    return /^\d{2}:\d{2}(:\d{2})?$/.test(value);
  }

  private extractTimeParts(value: string): {
    hh: number;
    mm: number;
    ss: number;
  } {
    if (this.isTimeOnly(value)) {
      const [hhStr, mmStr, ssStr = "0"] = value.split(":");
      const hh = Number(hhStr);
      const mm = Number(mmStr);
      const ss = Number(ssStr);

      if (
        Number.isNaN(hh) ||
        Number.isNaN(mm) ||
        Number.isNaN(ss) ||
        hh < 0 ||
        hh > 23 ||
        mm < 0 ||
        mm > 59 ||
        ss < 0 ||
        ss > 59
      ) {
        throw new Error("INVALID_TIME_FORMAT");
      }

      return { hh, mm, ss };
    }

    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      return {
        hh: d.getUTCHours(),
        mm: d.getUTCMinutes(),
        ss: d.getUTCSeconds(),
      };
    }

    const isoTimeMatch = /T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(value);
    if (isoTimeMatch) {
      const hh = Number(isoTimeMatch[1]);
      const mm = Number(isoTimeMatch[2]);
      const ss = Number(isoTimeMatch[3] ?? "0");

      if (
        Number.isNaN(hh) ||
        Number.isNaN(mm) ||
        Number.isNaN(ss) ||
        hh < 0 ||
        hh > 23 ||
        mm < 0 ||
        mm > 59 ||
        ss < 0 ||
        ss > 59
      ) {
        throw new Error("INVALID_TIME_FORMAT");
      }

      return { hh, mm, ss };
    }

    throw new Error("INVALID_TIME_FORMAT");
  }

  private parseDateOnlyUTC(dateStr: string): Date {
    const raw = String(dateStr ?? "").trim();
    if (!raw) throw new Error("INVALID_DATE");

    const base = raw.includes("T") ? raw.split("T")[0] : raw;

    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(base);
    if (!m) throw new Error("INVALID_DATE");

    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const da = Number(m[3]);

    const d = new Date(Date.UTC(y, mo, da, 0, 0, 0, 0));
    if (Number.isNaN(d.getTime())) throw new Error("INVALID_DATE");

    return d;
  }

  private buildStoredTimeUTC(dateUTC: Date, timeStr: LessonTimeInput): Date {
    const { hh, mm, ss } = this.extractTimeParts(timeStr);

    return new Date(
      Date.UTC(
        dateUTC.getUTCFullYear(),
        dateUTC.getUTCMonth(),
        dateUTC.getUTCDate(),
        hh,
        mm,
        ss,
        0,
      ),
    );
  }

  private buildLessonInstantFromStored(date: Date, time: Date): Date {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();

    const hh = time.getUTCHours();
    const mm = time.getUTCMinutes();
    const ss = time.getUTCSeconds();

    const localDateTime = `${year}-${this.pad2(month)}-${this.pad2(day)}T${this.pad2(
      hh,
    )}:${this.pad2(mm)}:${this.pad2(ss)}`;

    return fromZonedTime(localDateTime, APP_TIME_ZONE);
  }

  private async ensureLessonScheduleIsUnique(params: {
    classSubjectId: number;
    date: Date;
    startTime: Date;
    endTime: Date;
    ignoreLessonId?: number;
  }) {
    const { classSubjectId, date, startTime, endTime, ignoreLessonId } = params;

    const conflict = await prisma.lesson.findFirst({
      where: {
        classSubjectId,
        date,
        startTime,
        endTime,
        ...(ignoreLessonId ? { id: { not: ignoreLessonId } } : {}),
      },
      select: { id: true },
    });

    if (conflict) {
      throw new Error("LESSON_SCHEDULE_ALREADY_EXISTS");
    }
  }

  private async autoClosePastLessons() {
    const now = new Date();

    const candidates = await prisma.lesson.findMany({
      where: { status: LessonStatus.OPEN },
      select: { id: true, date: true, endTime: true },
    });

    if (candidates.length === 0) return;

    const toCloseIds: number[] = [];

    for (const lesson of candidates) {
      const endAt = this.buildLessonInstantFromStored(
        lesson.date,
        lesson.endTime,
      );

      if (endAt.getTime() < now.getTime()) {
        toCloseIds.push(lesson.id);
      }
    }

    if (toCloseIds.length === 0) return;

    await prisma.lesson.updateMany({
      where: { id: { in: toCloseIds } },
      data: { status: LessonStatus.CLOSED },
    });
  }

  async getAllLessons() {
    await this.autoClosePastLessons();
    return this.lessonRepository.findAll();
  }

  async getOpenLessons() {
    await this.autoClosePastLessons();
    return this.lessonRepository.findOpenLessons();
  }

  async getOpenLessonsForStudent(studentId: number) {
    await this.autoClosePastLessons();

    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) throw new Error("STUDENT_NOT_FOUND");

    const enrollments = await prisma.studentEnrollment.findMany({
      where: { studentId },
      select: { classSubjectId: true },
    });

    const classSubjectIds = [
      ...new Set(enrollments.map((enrollment) => enrollment.classSubjectId)),
    ];

    if (classSubjectIds.length === 0) return [];

    return this.lessonRepository.findOpenLessonsForClassSubjects(
      classSubjectIds,
    );
  }

  async getLessonsByTeacher(teacherId: number) {
    await this.autoClosePastLessons();

    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) throw new Error("TEACHER_NOT_FOUND");

    return this.lessonRepository.findByTeacher(teacherId);
  }

  async getLessonsByClassSubjectId(classSubjectId: number) {
    await this.autoClosePastLessons();

    if (!classSubjectId || isNaN(classSubjectId) || classSubjectId <= 0) {
      throw new Error("INVALID_CLASS_SUBJECT_ID");
    }

    const cs = await prisma.classSubject.findUnique({
      where: { id: classSubjectId },
    });

    if (!cs) throw new Error("CLASS_SUBJECT_NOT_FOUND");

    return this.lessonRepository.findByClassSubjectId(classSubjectId);
  }

  async getUpcomingLessonsByClassSubjectId(classSubjectId: number) {
    await this.autoClosePastLessons();

    if (!classSubjectId || isNaN(classSubjectId) || classSubjectId <= 0) {
      throw new Error("INVALID_CLASS_SUBJECT_ID");
    }

    const cs = await prisma.classSubject.findUnique({
      where: { id: classSubjectId },
    });

    if (!cs) throw new Error("CLASS_SUBJECT_NOT_FOUND");

    const nowBahia = toZonedTime(new Date(), APP_TIME_ZONE);

    const todayUTC = this.parseDateOnlyUTC(
      `${nowBahia.getFullYear()}-${this.pad2(nowBahia.getMonth() + 1)}-${this.pad2(
        nowBahia.getDate(),
      )}`,
    );

    const lessons =
      await this.lessonRepository.findByClassSubjectId(classSubjectId);

    return lessons.filter(
      (lesson) => lesson.date.getTime() >= todayUTC.getTime(),
    );
  }

  async getLessonById(id: number) {
    await this.autoClosePastLessons();

    const lesson = await this.lessonRepository.findById(id);
    if (!lesson) throw new Error("LESSON_NOT_FOUND");

    return lesson;
  }

  async getStudentsByLessonId(lessonId: number, teacherId: number | null) {
    await this.autoClosePastLessons();

    if (!lessonId || isNaN(lessonId) || lessonId <= 0) {
      throw new Error("INVALID_LESSON_ID");
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { classSubject: true },
    });

    if (!lesson) throw new Error("LESSON_NOT_FOUND");

    if (teacherId) {
      const ok = await prisma.lesson.findFirst({
        where: {
          id: lessonId,
          classSubject: { teacherId },
        },
      });

      if (!ok) throw new Error("LESSON_NOT_FOUND_FOR_TEACHER");
    }

    const enrollments = await prisma.studentEnrollment.findMany({
      where: { classSubjectId: lesson.classSubjectId },
      select: { studentId: true },
    });

    const studentIds = [...new Set(enrollments.map((e) => e.studentId))];
    if (studentIds.length === 0) return [];

    return prisma.student.findMany({
      where: { id: { in: studentIds } },
      include: { user: true, course: true },
      orderBy: { id: "asc" },
    });
  }

  async createLesson(input: {
    classSubjectId: number;
    date: string;
    startTime: LessonTimeInput;
    endTime: LessonTimeInput;
    status?: string;
  }) {
    await this.autoClosePastLessons();

    const { classSubjectId, date, startTime, endTime, status } = input;

    if (!classSubjectId || isNaN(classSubjectId) || classSubjectId <= 0) {
      throw new Error("INVALID_CLASS_SUBJECT_ID");
    }

    const classSubject = await prisma.classSubject.findUnique({
      where: { id: classSubjectId },
    });

    if (!classSubject) throw new Error("CLASS_SUBJECT_NOT_FOUND");

    const dateUTC = this.parseDateOnlyUTC(date);

    let startTimeUTC: Date;
    let endTimeUTC: Date;

    try {
      startTimeUTC = this.buildStoredTimeUTC(dateUTC, startTime);
    } catch {
      throw new Error("INVALID_START_TIME");
    }

    try {
      endTimeUTC = this.buildStoredTimeUTC(dateUTC, endTime);
    } catch {
      throw new Error("INVALID_END_TIME");
    }

    const startAt = this.buildLessonInstantFromStored(dateUTC, startTimeUTC);
    const endAt = this.buildLessonInstantFromStored(dateUTC, endTimeUTC);

    if (endAt.getTime() <= startAt.getTime()) {
      throw new Error("END_TIME_BEFORE_START_TIME");
    }

    await this.ensureLessonScheduleIsUnique({
      classSubjectId,
      date: dateUTC,
      startTime: startTimeUTC,
      endTime: endTimeUTC,
    });

    const validStatuses = Object.values(LessonStatus);
    let finalStatus: LessonStatus = LessonStatus.OPEN;

    if (status) {
      const statusEnum = status as LessonStatus;
      if (!validStatuses.includes(statusEnum)) {
        throw new Error("INVALID_STATUS");
      }
      finalStatus = statusEnum;
    }

    const now = new Date();
    if (endAt.getTime() < now.getTime()) {
      finalStatus = LessonStatus.CLOSED;
    }

    const result = await prisma.$transaction(async (tx) => {
      const createdLesson = await tx.lesson.create({
        data: {
          classSubjectId,
          date: dateUTC,
          startTime: startTimeUTC,
          endTime: endTimeUTC,
          status: finalStatus,
        },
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

      const enrollments = await tx.studentEnrollment.findMany({
        where: { classSubjectId },
        select: { studentId: true },
      });

      const studentIds = [...new Set(enrollments.map((e) => e.studentId))];

      if (studentIds.length > 0) {
        await tx.attendance.createMany({
          data: studentIds.map((studentId) => ({
            studentId,
            lessonId: createdLesson.id,
            recordType: AttendanceRecordType.MANUAL,
            status: AttendanceStatus.ABSENT,
          })),
          skipDuplicates: true,
        });
      }

      const lessonFull = await tx.lesson.findUnique({
        where: { id: createdLesson.id },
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

      return lessonFull!;
    });

    return result;
  }

  async updateLesson(
    id: number,
    input: {
      classSubjectId?: number;
      date?: string;
      startTime?: LessonTimeInput;
      endTime?: LessonTimeInput;
      status?: string;
    },
  ) {
    await this.autoClosePastLessons();

    const lesson = await this.getLessonById(id);
    const now = new Date();

    const currentDateUTC = lesson.date;
    const currentStartTimeUTC = lesson.startTime;
    const currentEndTimeUTC = lesson.endTime;

    const finalDateUTC =
      input.date !== undefined
        ? this.parseDateOnlyUTC(input.date)
        : currentDateUTC;

    let finalStartTimeUTC: Date;
    let finalEndTimeUTC: Date;

    try {
      finalStartTimeUTC =
        input.startTime !== undefined
          ? this.buildStoredTimeUTC(finalDateUTC, input.startTime)
          : currentStartTimeUTC;
    } catch {
      throw new Error("INVALID_START_TIME");
    }

    try {
      finalEndTimeUTC =
        input.endTime !== undefined
          ? this.buildStoredTimeUTC(finalDateUTC, input.endTime)
          : currentEndTimeUTC;
    } catch {
      throw new Error("INVALID_END_TIME");
    }

    const finalStartAt = this.buildLessonInstantFromStored(
      finalDateUTC,
      finalStartTimeUTC,
    );
    const finalEndAt = this.buildLessonInstantFromStored(
      finalDateUTC,
      finalEndTimeUTC,
    );

    if (finalEndAt.getTime() <= finalStartAt.getTime()) {
      throw new Error("END_TIME_BEFORE_START_TIME");
    }

    const isPastByEndTime = finalEndAt.getTime() < now.getTime();

    if (input.status === "OPEN" && isPastByEndTime) {
      throw new Error("CANNOT_REOPEN_PAST_LESSON");
    }

    const data: any = {};
    const { classSubjectId, date, startTime, endTime, status } = input;

    const finalClassSubjectId =
      classSubjectId !== undefined ? classSubjectId : lesson.classSubjectId;

    if (classSubjectId !== undefined) {
      if (!classSubjectId || isNaN(classSubjectId) || classSubjectId <= 0) {
        throw new Error("INVALID_CLASS_SUBJECT_ID");
      }

      const cs = await prisma.classSubject.findUnique({
        where: { id: classSubjectId },
      });

      if (!cs) throw new Error("CLASS_SUBJECT_NOT_FOUND");

      data.classSubjectId = classSubjectId;
    }

    await this.ensureLessonScheduleIsUnique({
      classSubjectId: finalClassSubjectId,
      date: finalDateUTC,
      startTime: finalStartTimeUTC,
      endTime: finalEndTimeUTC,
      ignoreLessonId: id,
    });

    if (date !== undefined) data.date = finalDateUTC;
    if (startTime !== undefined || date !== undefined)
      data.startTime = finalStartTimeUTC;
    if (endTime !== undefined || date !== undefined)
      data.endTime = finalEndTimeUTC;

    if (status !== undefined) {
      const validStatuses = Object.values(LessonStatus);
      const statusEnum = status as LessonStatus;

      if (!validStatuses.includes(statusEnum)) {
        throw new Error("INVALID_STATUS");
      }

      if (statusEnum === LessonStatus.OPEN && isPastByEndTime) {
        throw new Error("CANNOT_REOPEN_PAST_LESSON");
      }

      data.status = statusEnum;
    }

    if (isPastByEndTime) {
      data.status = LessonStatus.CLOSED;
    }

    return this.lessonRepository.update(id, data);
  }

  async deleteLesson(id: number) {
    await this.autoClosePastLessons();

    const lesson = await prisma.lesson.findUnique({
      where: { id },
      include: {
        attendanceRecords: { include: { justification: true } },
      },
    });

    if (!lesson) throw new Error("LESSON_NOT_FOUND");

    const hasNonAbsent = lesson.attendanceRecords.some(
      (a) => a.status !== AttendanceStatus.ABSENT,
    );

    const hasJustification = lesson.attendanceRecords.some(
      (a) => a.justification !== null,
    );

    if (hasNonAbsent || hasJustification) {
      throw new Error("LESSON_HAS_DEPENDENCIES");
    }

    try {
      await prisma.$transaction([
        prisma.attendance.deleteMany({ where: { lessonId: id } }),
        prisma.lesson.delete({ where: { id } }),
      ]);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("LESSON_HAS_DEPENDENCIES");
      }
      throw error;
    }
  }
}
