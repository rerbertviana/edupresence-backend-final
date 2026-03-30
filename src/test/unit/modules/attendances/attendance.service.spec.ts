import {
  AttendanceRecordType,
  AttendanceStatus,
  LessonStatus,
} from "@prisma/client";
import prisma from "../../../../prisma/client";
import { AttendanceService } from "../../../../modules/attendances/attendance.service";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    lesson: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    studentEnrollment: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    studentDevice: {
      findUnique: jest.fn(),
    },
    teacher: {
      findUnique: jest.fn(),
    },
    classSubject: {
      findMany: jest.fn(),
    },
    attendance: {
      findMany: jest.fn(),
    },
  },
}));

describe("AttendanceService", () => {
  const repositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByStudentAndLesson: jest.fn(),
    create: jest.fn(),
    updateById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findPendingByTeacher: jest.fn(),
    findByStudentWithFilters: jest.fn(),
    findByLesson: jest.fn(),
  };

  let service: AttendanceService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AttendanceService(repositoryMock as any);
  });

  describe("getAttendanceById", () => {
    it("should return attendance when found", async () => {
      const attendance = { id: 1 };

      repositoryMock.findById.mockResolvedValue(attendance);

      const result = await service.getAttendanceById(1);

      expect(repositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(attendance);
    });

    it("should throw ATTENDANCE_NOT_FOUND when not found", async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await expect(service.getAttendanceById(1)).rejects.toThrow(
        "ATTENDANCE_NOT_FOUND",
      );
    });
  });

  describe("createOrUpdateAttendance", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(
        service.createOrUpdateAttendance(
          0,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("INVALID_STUDENT_ID");
    });

    it("should throw INVALID_LESSON_ID when lessonId is invalid", async () => {
      await expect(
        service.createOrUpdateAttendance(
          1,
          0,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("INVALID_LESSON_ID");
    });

    it("should throw INVALID_RECORD_TYPE when recordType is invalid", async () => {
      await expect(
        service.createOrUpdateAttendance(1, 1, "INVALID_TYPE", undefined, null),
      ).rejects.toThrow("INVALID_RECORD_TYPE");
    });

    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("STUDENT_NOT_FOUND");
    });

    it("should throw LESSON_NOT_FOUND when lesson does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("LESSON_NOT_FOUND");
    });

    it("should throw STUDENT_NOT_ENROLLED_IN_CLASS when enrollment does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue(
        null,
      );

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("STUDENT_NOT_ENROLLED_IN_CLASS");
    });

    it("should throw INVALID_DEVICE_FOR_STUDENT when device is not linked to the student", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      (prisma.studentDevice.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          "device-123",
        ),
      ).rejects.toThrow("INVALID_DEVICE_FOR_STUDENT");
    });

    it("should throw LESSON_NOT_OPEN_FOR_CHECKIN when lesson is not open", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.CLOSED,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue(null);

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("LESSON_NOT_OPEN_FOR_CHECKIN");
    });

    it("should create a new CHECKIN attendance when none exists", async () => {
      const createdAttendance = { id: 99 };

      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue(null);
      repositoryMock.create.mockResolvedValue(createdAttendance);

      const result = await service.createOrUpdateAttendance(
        1,
        1,
        AttendanceRecordType.CHECKIN,
        undefined,
        null,
      );

      expect(repositoryMock.create).toHaveBeenCalledWith(
        1,
        1,
        AttendanceRecordType.CHECKIN,
        AttendanceStatus.PENDING,
        null,
      );
      expect(result).toEqual(createdAttendance);
    });

    it("should throw ATTENDANCE_ALREADY_EXISTS when checkin exists and is not ABSENT", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue({
        id: 5,
        status: AttendanceStatus.PRESENT,
      });

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.CHECKIN,
          undefined,
          null,
        ),
      ).rejects.toThrow("ATTENDANCE_ALREADY_EXISTS");
    });

    it("should update existing ABSENT attendance to PENDING on checkin", async () => {
      const updatedAttendance = { id: 5, status: AttendanceStatus.PENDING };

      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue({
        id: 5,
        status: AttendanceStatus.ABSENT,
      });
      repositoryMock.updateById.mockResolvedValue(updatedAttendance);

      const result = await service.createOrUpdateAttendance(
        1,
        1,
        AttendanceRecordType.CHECKIN,
        undefined,
        null,
      );

      expect(repositoryMock.updateById).toHaveBeenCalledWith(
        5,
        expect.objectContaining({
          status: AttendanceStatus.PENDING,
          recordType: AttendanceRecordType.CHECKIN,
        }),
      );
      expect(result).toEqual(updatedAttendance);
    });

    it("should throw INVALID_STATUS when MANUAL attendance has invalid status", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue(null);

      await expect(
        service.createOrUpdateAttendance(
          1,
          1,
          AttendanceRecordType.MANUAL,
          undefined,
          null,
        ),
      ).rejects.toThrow("INVALID_STATUS");
    });

    it("should create MANUAL attendance when it does not exist", async () => {
      const createdAttendance = { id: 100, status: AttendanceStatus.PRESENT };

      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue(null);
      repositoryMock.create.mockResolvedValue(createdAttendance);

      const result = await service.createOrUpdateAttendance(
        1,
        1,
        AttendanceRecordType.MANUAL,
        AttendanceStatus.PRESENT,
        null,
      );

      expect(repositoryMock.create).toHaveBeenCalledWith(
        1,
        1,
        AttendanceRecordType.MANUAL,
        AttendanceStatus.PRESENT,
        null,
      );
      expect(result).toEqual(createdAttendance);
    });

    it("should update MANUAL attendance when it already exists", async () => {
      const updatedAttendance = { id: 8, status: AttendanceStatus.JUSTIFIED };

      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.lesson.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        classSubjectId: 10,
        status: LessonStatus.OPEN,
      });
      (prisma.studentEnrollment.findUnique as jest.Mock).mockResolvedValue({
        studentId: 1,
        classSubjectId: 10,
      });
      repositoryMock.findByStudentAndLesson.mockResolvedValue({
        id: 8,
        status: AttendanceStatus.PRESENT,
      });
      repositoryMock.updateById.mockResolvedValue(updatedAttendance);

      const result = await service.createOrUpdateAttendance(
        1,
        1,
        AttendanceRecordType.MANUAL,
        AttendanceStatus.JUSTIFIED,
        null,
      );

      expect(repositoryMock.updateById).toHaveBeenCalledWith(
        8,
        expect.objectContaining({
          status: AttendanceStatus.JUSTIFIED,
          recordType: AttendanceRecordType.MANUAL,
        }),
      );
      expect(result).toEqual(updatedAttendance);
    });
  });

  describe("updateAttendance", () => {
    it("should throw INVALID_STATUS when status is invalid", async () => {
      await expect(service.updateAttendance(1, "INVALID")).rejects.toThrow(
        "INVALID_STATUS",
      );
    });

    it("should convert CHECKIN to MANUAL when updating", async () => {
      jest.spyOn(service, "getAttendanceById").mockResolvedValue({
        id: 1,
        recordType: AttendanceRecordType.CHECKIN,
      } as any);

      repositoryMock.update.mockResolvedValue({
        id: 1,
        status: AttendanceStatus.PRESENT,
      });

      const result = await service.updateAttendance(
        1,
        AttendanceStatus.PRESENT,
      );

      expect(repositoryMock.update).toHaveBeenCalledWith(1, {
        status: AttendanceStatus.PRESENT,
        recordType: AttendanceRecordType.MANUAL,
      });
      expect(result).toEqual({
        id: 1,
        status: AttendanceStatus.PRESENT,
      });
    });

    it("should keep recordType undefined when attendance is already MANUAL", async () => {
      jest.spyOn(service, "getAttendanceById").mockResolvedValue({
        id: 1,
        recordType: AttendanceRecordType.MANUAL,
      } as any);

      repositoryMock.update.mockResolvedValue({
        id: 1,
        status: AttendanceStatus.ABSENT,
      });

      await service.updateAttendance(1, AttendanceStatus.ABSENT);

      expect(repositoryMock.update).toHaveBeenCalledWith(1, {
        status: AttendanceStatus.ABSENT,
        recordType: undefined,
      });
    });
  });

  describe("deleteAttendance", () => {
    it("should delete attendance successfully", async () => {
      jest
        .spyOn(service, "getAttendanceById")
        .mockResolvedValue({ id: 1 } as any);
      repositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteAttendance(1);

      expect(repositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should throw ATTENDANCE_HAS_DEPENDENCIES when repository throws Prisma P2003", async () => {
      jest
        .spyOn(service, "getAttendanceById")
        .mockResolvedValue({ id: 1 } as any);
      repositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteAttendance(1)).rejects.toThrow(
        "ATTENDANCE_HAS_DEPENDENCIES",
      );
    });
  });

  describe("getPendingByTeacher", () => {
    it("should throw INVALID_TEACHER_ID when teacherId is invalid", async () => {
      await expect(service.getPendingByTeacher(0)).rejects.toThrow(
        "INVALID_TEACHER_ID",
      );
    });

    it("should throw TEACHER_NOT_FOUND when teacher does not exist", async () => {
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getPendingByTeacher(1)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should return pending attendances for teacher", async () => {
      const pending = [{ id: 1 }];

      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      repositoryMock.findPendingByTeacher.mockResolvedValue(pending);

      const result = await service.getPendingByTeacher(1);

      expect(repositoryMock.findPendingByTeacher).toHaveBeenCalledWith(1);
      expect(result).toEqual(pending);
    });
  });

  describe("getAllPendingAttendances", () => {
    it("should filter only PENDING CHECKIN attendances", async () => {
      repositoryMock.findAll.mockResolvedValue([
        {
          id: 1,
          status: AttendanceStatus.PENDING,
          recordType: AttendanceRecordType.CHECKIN,
        },
        {
          id: 2,
          status: AttendanceStatus.PRESENT,
          recordType: AttendanceRecordType.CHECKIN,
        },
        {
          id: 3,
          status: AttendanceStatus.PENDING,
          recordType: AttendanceRecordType.MANUAL,
        },
      ]);

      const result = await service.getAllPendingAttendances();

      expect(result).toEqual([
        {
          id: 1,
          status: AttendanceStatus.PENDING,
          recordType: AttendanceRecordType.CHECKIN,
        },
      ]);
    });
  });

  describe("getStudentAttendances", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.getStudentAttendances(0)).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw INVALID_FROM_DATE when from is invalid", async () => {
      await expect(
        service.getStudentAttendances(1, undefined, "invalid-date"),
      ).rejects.toThrow("INVALID_FROM_DATE");
    });

    it("should throw INVALID_TO_DATE when to is invalid", async () => {
      await expect(
        service.getStudentAttendances(1, undefined, undefined, "invalid-date"),
      ).rejects.toThrow("INVALID_TO_DATE");
    });

    it("should call repository with parsed filters", async () => {
      repositoryMock.findByStudentWithFilters.mockResolvedValue([{ id: 1 }]);

      const result = await service.getStudentAttendances(
        1,
        5,
        "2025-01-01",
        "2025-01-31",
      );

      expect(repositoryMock.findByStudentWithFilters).toHaveBeenCalledWith(
        1,
        5,
        expect.any(Date),
        expect.any(Date),
      );
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe("getLessonAttendances", () => {
    it("should throw INVALID_LESSON_ID when lessonId is invalid", async () => {
      await expect(service.getLessonAttendances(0)).rejects.toThrow(
        "INVALID_LESSON_ID",
      );
    });

    it("should return lesson attendances", async () => {
      const attendances = [{ id: 1 }];

      repositoryMock.findByLesson.mockResolvedValue(attendances);

      const result = await service.getLessonAttendances(10);

      expect(repositoryMock.findByLesson).toHaveBeenCalledWith(10);
      expect(result).toEqual(attendances);
    });
  });
});
