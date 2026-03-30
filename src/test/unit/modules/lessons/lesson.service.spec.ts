import {
  AttendanceRecordType,
  AttendanceStatus,
  LessonStatus,
} from "@prisma/client";
import prisma from "../../../../prisma/client";
import { LessonService } from "../../../../modules/lessons/lesson.service";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    teacher: {
      findUnique: jest.fn(),
    },
    classSubject: {
      findUnique: jest.fn(),
    },
    studentEnrollment: {
      findMany: jest.fn(),
    },
    lesson: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
    },
    attendance: {
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

describe("LessonService", () => {
  const lessonRepositoryMock = {
    findAll: jest.fn(),
    findOpenLessons: jest.fn(),
    findOpenLessonsForClassSubjects: jest.fn(),
    findByTeacher: jest.fn(),
    findByClassSubjectId: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
  };

  let service: LessonService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LessonService(lessonRepositoryMock as any);
    (prisma.lesson.findMany as jest.Mock).mockResolvedValue([]);
  });

  describe("getAllLessons", () => {
    it("should return all lessons", async () => {
      const lessons = [{ id: 1 }];
      lessonRepositoryMock.findAll.mockResolvedValue(lessons);

      const result = await service.getAllLessons();

      expect(lessonRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(lessons);
    });
  });

  describe("getOpenLessonsForStudent", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.getOpenLessonsForStudent(0)).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getOpenLessonsForStudent(1)).rejects.toThrow(
        "STUDENT_NOT_FOUND",
      );
    });

    it("should return empty array when student has no enrollments", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.studentEnrollment.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.getOpenLessonsForStudent(1);

      expect(result).toEqual([]);
    });

    it("should return open lessons for enrolled class-subjects", async () => {
      const lessons = [{ id: 10 }];

      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.studentEnrollment.findMany as jest.Mock).mockResolvedValue([
        { classSubjectId: 5 },
        { classSubjectId: 5 },
        { classSubjectId: 7 },
      ]);
      lessonRepositoryMock.findOpenLessonsForClassSubjects.mockResolvedValue(
        lessons,
      );

      const result = await service.getOpenLessonsForStudent(1);

      expect(
        lessonRepositoryMock.findOpenLessonsForClassSubjects,
      ).toHaveBeenCalledWith([5, 7]);
      expect(result).toEqual(lessons);
    });
  });

  describe("getLessonsByTeacher", () => {
    it("should throw INVALID_TEACHER_ID when teacherId is invalid", async () => {
      await expect(service.getLessonsByTeacher(0)).rejects.toThrow(
        "INVALID_TEACHER_ID",
      );
    });

    it("should throw TEACHER_NOT_FOUND when teacher does not exist", async () => {
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getLessonsByTeacher(1)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should return lessons by teacher", async () => {
      const lessons = [{ id: 1 }];

      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      lessonRepositoryMock.findByTeacher.mockResolvedValue(lessons);

      const result = await service.getLessonsByTeacher(1);

      expect(lessonRepositoryMock.findByTeacher).toHaveBeenCalledWith(1);
      expect(result).toEqual(lessons);
    });
  });

  describe("getLessonsByClassSubjectId", () => {
    it("should throw INVALID_CLASS_SUBJECT_ID when invalid", async () => {
      await expect(service.getLessonsByClassSubjectId(0)).rejects.toThrow(
        "INVALID_CLASS_SUBJECT_ID",
      );
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when not found", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getLessonsByClassSubjectId(1)).rejects.toThrow(
        "CLASS_SUBJECT_NOT_FOUND",
      );
    });

    it("should return lessons by classSubject", async () => {
      const lessons = [{ id: 1 }];

      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });
      lessonRepositoryMock.findByClassSubjectId.mockResolvedValue(lessons);

      const result = await service.getLessonsByClassSubjectId(1);

      expect(lessonRepositoryMock.findByClassSubjectId).toHaveBeenCalledWith(1);
      expect(result).toEqual(lessons);
    });
  });

  describe("getLessonById", () => {
    it("should throw LESSON_NOT_FOUND when lesson does not exist", async () => {
      lessonRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getLessonById(1)).rejects.toThrow(
        "LESSON_NOT_FOUND",
      );
    });

    it("should return lesson when found", async () => {
      const lesson = { id: 1 };

      lessonRepositoryMock.findById.mockResolvedValue(lesson);

      const result = await service.getLessonById(1);

      expect(lessonRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(lesson);
    });
  });

  describe("getStudentsByLessonId", () => {
    it("should throw INVALID_LESSON_ID when lessonId is invalid", async () => {
      await expect(service.getStudentsByLessonId(0, null)).rejects.toThrow(
        "INVALID_LESSON_ID",
      );
    });

    it("should throw LESSON_NOT_FOUND when lesson does not exist", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getStudentsByLessonId(1, null)).rejects.toThrow(
        "LESSON_NOT_FOUND",
      );
    });

    it("should throw LESSON_NOT_FOUND_FOR_TEACHER when lesson is not from teacher", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
      });
      (prisma.lesson.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(service.getStudentsByLessonId(1, 7)).rejects.toThrow(
        "LESSON_NOT_FOUND_FOR_TEACHER",
      );
    });

    it("should return empty array when no enrolled students exist", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
      });
      (prisma.studentEnrollment.findMany as jest.Mock).mockResolvedValue([]);

      const result = await service.getStudentsByLessonId(1, null);

      expect(result).toEqual([]);
    });

    it("should return students for lesson", async () => {
      const students = [{ id: 1 }];

      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
      });
      (prisma.studentEnrollment.findMany as jest.Mock).mockResolvedValue([
        { studentId: 1 },
        { studentId: 2 },
        { studentId: 2 },
      ]);
      (prisma.student.findMany as jest.Mock).mockResolvedValue(students);

      const result = await service.getStudentsByLessonId(1, null);

      expect(prisma.student.findMany).toHaveBeenCalledWith({
        where: { id: { in: [1, 2] } },
        include: { user: true, course: true },
        orderBy: { id: "asc" },
      });
      expect(result).toEqual(students);
    });
  });

  describe("createLesson", () => {
    it("should throw INVALID_CLASS_SUBJECT_ID when invalid", async () => {
      await expect(
        service.createLesson({
          classSubjectId: 0,
          date: "2026-03-07",
          startTime: "08:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow("INVALID_CLASS_SUBJECT_ID");
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when classSubject does not exist", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "2026-03-07",
          startTime: "08:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow("CLASS_SUBJECT_NOT_FOUND");
    });

    it("should throw INVALID_DATE when date is invalid", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "invalid-date",
          startTime: "08:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow("INVALID_DATE");
    });

    it("should throw INVALID_START_TIME when startTime is invalid", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "2026-03-07",
          startTime: "99:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow("INVALID_START_TIME");
    });

    it("should throw INVALID_END_TIME when endTime is invalid", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "2026-03-07",
          startTime: "08:00",
          endTime: "99:00",
        }),
      ).rejects.toThrow("INVALID_END_TIME");
    });

    it("should throw END_TIME_BEFORE_START_TIME when endTime is before startTime", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "2026-03-07",
          startTime: "10:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow("END_TIME_BEFORE_START_TIME");
    });

    it("should throw LESSON_SCHEDULE_ALREADY_EXISTS when schedule conflicts", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });
      (prisma.lesson.findFirst as jest.Mock).mockResolvedValue({ id: 99 });

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "2026-03-07",
          startTime: "08:00",
          endTime: "09:00",
        }),
      ).rejects.toThrow("LESSON_SCHEDULE_ALREADY_EXISTS");
    });

    it("should throw INVALID_STATUS when status is invalid", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });
      (prisma.lesson.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createLesson({
          classSubjectId: 1,
          date: "2026-03-07",
          startTime: "08:00",
          endTime: "09:00",
          status: "INVALID",
        }),
      ).rejects.toThrow("INVALID_STATUS");
    });

    it("should create lesson through transaction", async () => {
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
      });
      (prisma.lesson.findFirst as jest.Mock).mockResolvedValue(null);

      const lessonFull = { id: 1, attendanceRecords: [] };

      (prisma.$transaction as jest.Mock).mockImplementation(
        async (callback: any) => {
          const tx = {
            lesson: {
              create: jest.fn().mockResolvedValue({ id: 1 }),
              findUnique: jest.fn().mockResolvedValue(lessonFull),
            },
            studentEnrollment: {
              findMany: jest.fn().mockResolvedValue([{ studentId: 10 }]),
            },
            attendance: {
              createMany: jest.fn().mockResolvedValue({ count: 1 }),
            },
          };

          return callback(tx);
        },
      );

      const result = await service.createLesson({
        classSubjectId: 1,
        date: "2026-03-07",
        startTime: "08:00",
        endTime: "09:00",
      });

      expect(result).toEqual(lessonFull);
    });
  });

  describe("updateLesson", () => {
    it("should throw LESSON_NOT_FOUND when lesson does not exist", async () => {
      jest
        .spyOn(service, "getLessonById")
        .mockRejectedValue(new Error("LESSON_NOT_FOUND"));

      await expect(
        service.updateLesson(1, {
          status: "CLOSED",
        }),
      ).rejects.toThrow("LESSON_NOT_FOUND");
    });

    it("should throw INVALID_CLASS_SUBJECT_ID when classSubjectId is invalid", async () => {
      jest.spyOn(service, "getLessonById").mockResolvedValue({
        id: 1,
        classSubjectId: 1,
        date: new Date("2026-03-07T00:00:00.000Z"),
        startTime: new Date("2026-03-07T08:00:00.000Z"),
        endTime: new Date("2026-03-07T09:00:00.000Z"),
      } as any);

      await expect(
        service.updateLesson(1, { classSubjectId: 0 }),
      ).rejects.toThrow("INVALID_CLASS_SUBJECT_ID");
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when classSubject does not exist", async () => {
      jest.spyOn(service, "getLessonById").mockResolvedValue({
        id: 1,
        classSubjectId: 1,
        date: new Date("2026-03-07T00:00:00.000Z"),
        startTime: new Date("2026-03-07T08:00:00.000Z"),
        endTime: new Date("2026-03-07T09:00:00.000Z"),
      } as any);

      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.updateLesson(1, { classSubjectId: 2 }),
      ).rejects.toThrow("CLASS_SUBJECT_NOT_FOUND");
    });

    it("should throw INVALID_STATUS when status is invalid", async () => {
      jest.spyOn(service, "getLessonById").mockResolvedValue({
        id: 1,
        classSubjectId: 1,
        date: new Date("2026-03-07T00:00:00.000Z"),
        startTime: new Date("2026-03-07T08:00:00.000Z"),
        endTime: new Date("2026-03-07T09:00:00.000Z"),
      } as any);

      (prisma.lesson.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        service.updateLesson(1, { status: "INVALID" }),
      ).rejects.toThrow("INVALID_STATUS");
    });

    it("should call repository update successfully", async () => {
      const updated = { id: 1, status: "CLOSED" };

      jest.spyOn(service, "getLessonById").mockResolvedValue({
        id: 1,
        classSubjectId: 1,
        date: new Date("2099-03-07T00:00:00.000Z"),
        startTime: new Date("2099-03-07T08:00:00.000Z"),
        endTime: new Date("2099-03-07T09:00:00.000Z"),
      } as any);

      (prisma.lesson.findFirst as jest.Mock).mockResolvedValue(null);
      lessonRepositoryMock.update.mockResolvedValue(updated);

      const result = await service.updateLesson(1, {
        status: LessonStatus.CLOSED,
      });

      expect(lessonRepositoryMock.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          status: LessonStatus.CLOSED,
        }),
      );
      expect(result).toEqual(updated);
    });
  });

  describe("deleteLesson", () => {
    it("should throw LESSON_NOT_FOUND when lesson does not exist", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.deleteLesson(1)).rejects.toThrow("LESSON_NOT_FOUND");
    });

    it("should throw LESSON_HAS_DEPENDENCIES when there is non-ABSENT attendance", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        attendanceRecords: [
          { status: AttendanceStatus.PRESENT, justification: null },
        ],
      });

      await expect(service.deleteLesson(1)).rejects.toThrow(
        "LESSON_HAS_DEPENDENCIES",
      );
    });

    it("should throw LESSON_HAS_DEPENDENCIES when there is justification", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        attendanceRecords: [
          { status: AttendanceStatus.ABSENT, justification: { id: 1 } },
        ],
      });

      await expect(service.deleteLesson(1)).rejects.toThrow(
        "LESSON_HAS_DEPENDENCIES",
      );
    });

    it("should delete lesson successfully", async () => {
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        attendanceRecords: [
          { status: AttendanceStatus.ABSENT, justification: null },
        ],
      });
      (prisma.$transaction as jest.Mock).mockResolvedValue(undefined);

      await service.deleteLesson(1);

      expect(prisma.$transaction).toHaveBeenCalled();
    });
  });
});
