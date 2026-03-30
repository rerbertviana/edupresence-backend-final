import type { Request } from "express";
import prisma from "../../../../prisma/client";
import { createMockResponse } from "../../../mocks/http.mock";
import { AttendanceController } from "../../../../modules/attendances/attendance.controller";
import { AttendanceRecordType } from "@prisma/client";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findFirst: jest.fn(),
    },
    teacher: {
      findFirst: jest.fn(),
    },
  },
}));

describe("AttendanceController", () => {
  const serviceMock = {
    getAllAttendances: jest.fn(),
    getAttendanceById: jest.fn(),
    createOrUpdateAttendance: jest.fn(),
    updateAttendance: jest.fn(),
    deleteAttendance: jest.fn(),
    getAllPendingAttendances: jest.fn(),
    getPendingByTeacher: jest.fn(),
    getStudentAttendances: jest.fn(),
    getLessonAttendances: jest.fn(),
    getTeacherStudents: jest.fn(),
    getTeacherLessons: jest.fn(),
    getTeacherAttendances: jest.fn(),
    getTeacherLessonAttendances: jest.fn(),
  };

  let controller: AttendanceController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new AttendanceController(serviceMock as any);
  });

  describe("getById", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid attendance id",
      });
    });

    it("should return 404 when attendance is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      serviceMock.getAttendanceById.mockRejectedValue(
        new Error("ATTENDANCE_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Attendance not found",
      });
    });

    it("should return attendance when found", async () => {
      const attendance = { id: 1 };
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      serviceMock.getAttendanceById.mockResolvedValue(attendance);

      await controller.getById(req, res);

      expect(serviceMock.getAttendanceById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(attendance);
    });
  });

  describe("create", () => {
    it("should return 401 when user is missing", async () => {
      const req = { body: {} } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return 400 when lessonId is invalid", async () => {
      const req = {
        user: { userId: 1, role: "TEACHER" },
        body: {
          studentId: 1,
          lessonId: "abc",
          recordType: "MANUAL",
          status: "PRESENT",
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid lesson id" });
    });

    it("should return 403 when STUDENT tries to create MANUAL attendance", async () => {
      const req = {
        user: { userId: 1, role: "STUDENT" },
        body: {
          studentId: 1,
          lessonId: 1,
          recordType: "MANUAL",
          status: "PRESENT",
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: "Only teachers or admins can create manual attendance records",
      });
    });

    it("should return 400 when teacher/admin sends invalid studentId for MANUAL", async () => {
      const req = {
        user: { userId: 1, role: "TEACHER" },
        body: {
          studentId: "abc",
          lessonId: 1,
          recordType: "MANUAL",
          status: "PRESENT",
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid student id" });
    });

    it("should return 201 when TEACHER creates MANUAL attendance", async () => {
      const attendance = { id: 1 };

      const req = {
        user: { userId: 10, role: "TEACHER" },
        body: {
          studentId: 2,
          lessonId: 3,
          recordType: "MANUAL",
          status: "PRESENT",
          deviceId: null,
        },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.createOrUpdateAttendance.mockResolvedValue(attendance);

      await controller.create(req, res);

      expect(serviceMock.createOrUpdateAttendance).toHaveBeenCalledWith(
        2,
        3,
        "MANUAL",
        "PRESENT",
        null,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(attendance);
    });

    it("should return 201 when STUDENT creates CHECKIN attendance", async () => {
      const attendance = { id: 1 };

      (prisma.student.findFirst as jest.Mock).mockResolvedValue({ id: 99 });

      const req = {
        user: { userId: 10, role: "STUDENT" },
        body: {
          lessonId: 3,
          recordType: AttendanceRecordType.CHECKIN,
          deviceId: "device-1",
        },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.createOrUpdateAttendance.mockResolvedValue(attendance);

      await controller.create(req, res);

      expect(serviceMock.createOrUpdateAttendance).toHaveBeenCalledWith(
        99,
        3,
        AttendanceRecordType.CHECKIN,
        undefined,
        "device-1",
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(attendance);
    });

    it("should return 401 when logged STUDENT is not found", async () => {
      (prisma.student.findFirst as jest.Mock).mockResolvedValue(null);

      const req = {
        user: { userId: 10, role: "STUDENT" },
        body: {
          lessonId: 3,
          recordType: AttendanceRecordType.CHECKIN,
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should map ATTENDANCE_ALREADY_EXISTS to 409", async () => {
      const req = {
        user: { userId: 10, role: "TEACHER" },
        body: {
          studentId: 2,
          lessonId: 3,
          recordType: "MANUAL",
          status: "PRESENT",
        },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.createOrUpdateAttendance.mockRejectedValue(
        new Error("ATTENDANCE_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Attendance record already exists for this student/lesson",
      });
    });

    it("should map LESSON_NOT_OPEN_FOR_CHECKIN to 400", async () => {
      (prisma.student.findFirst as jest.Mock).mockResolvedValue({ id: 99 });

      const req = {
        user: { userId: 10, role: "STUDENT" },
        body: {
          lessonId: 3,
          recordType: AttendanceRecordType.CHECKIN,
        },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.createOrUpdateAttendance.mockRejectedValue(
        new Error("LESSON_NOT_OPEN_FOR_CHECKIN"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Esta aula não está aberta para check-in.",
      });
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: { status: "PRESENT" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid attendance id",
      });
    });

    it("should return 400 when status is invalid", async () => {
      const req = {
        params: { id: "1" },
        body: { status: "INVALID" },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.updateAttendance.mockRejectedValue(
        new Error("INVALID_STATUS"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid status" });
    });

    it("should return updated attendance", async () => {
      const attendance = { id: 1, status: "PRESENT" };

      const req = {
        params: { id: "1" },
        body: { status: "PRESENT" },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.updateAttendance.mockResolvedValue(attendance);

      await controller.update(req, res);

      expect(serviceMock.updateAttendance).toHaveBeenCalledWith(1, "PRESENT");
      expect(res.json).toHaveBeenCalledWith(attendance);
    });
  });

  describe("delete", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid attendance id",
      });
    });

    it("should return 404 when attendance is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      serviceMock.deleteAttendance.mockRejectedValue(
        new Error("ATTENDANCE_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Attendance not found",
      });
    });

    it("should return 204 when delete succeeds", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      serviceMock.deleteAttendance.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(serviceMock.deleteAttendance).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });
  });

  describe("getPending", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getPending(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return 403 for role other than ADMIN or TEACHER", async () => {
      const req = {
        user: { userId: 1, role: "STUDENT" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getPending(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: "Only admins and teachers can view pending attendances",
      });
    });

    it("should return pending attendances for ADMIN", async () => {
      const pending = [{ id: 1 }];

      const req = {
        user: { userId: 1, role: "ADMIN" },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.getAllPendingAttendances.mockResolvedValue(pending);

      await controller.getPending(req, res);

      expect(serviceMock.getAllPendingAttendances).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(pending);
    });

    it("should return pending attendances for TEACHER", async () => {
      const pending = [{ id: 1 }];

      (prisma.teacher.findFirst as jest.Mock).mockResolvedValue({ id: 7 });

      const req = {
        user: { userId: 10, role: "TEACHER" },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.getPendingByTeacher.mockResolvedValue(pending);

      await controller.getPending(req, res);

      expect(serviceMock.getPendingByTeacher).toHaveBeenCalledWith(7);
      expect(res.json).toHaveBeenCalledWith(pending);
    });
  });

  describe("getByLesson", () => {
    it("should return 400 when lessonId is invalid", async () => {
      const req = { params: { lessonId: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.getByLesson(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid lesson id" });
    });

    it("should return lesson attendances", async () => {
      const attendances = [{ id: 1 }];
      const req = { params: { lessonId: "2" } } as unknown as Request;
      const res = createMockResponse();

      serviceMock.getLessonAttendances.mockResolvedValue(attendances);

      await controller.getByLesson(req, res);

      expect(serviceMock.getLessonAttendances).toHaveBeenCalledWith(2);
      expect(res.json).toHaveBeenCalledWith(attendances);
    });
  });

  describe("getTeacherStudents", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getTeacherStudents(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return 403 when user is not a teacher", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getTeacherStudents(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: "Only teachers can view their students",
      });
    });

    it("should return students for logged teacher", async () => {
      const students = [{ id: 1, user: { name: "Aluno" } }];

      (prisma.teacher.findFirst as jest.Mock).mockResolvedValue({ id: 77 });

      const req = {
        user: { userId: 10, role: "TEACHER" },
      } as unknown as Request;
      const res = createMockResponse();

      serviceMock.getTeacherStudents.mockResolvedValue(students);

      await controller.getTeacherStudents(req, res);

      expect(serviceMock.getTeacherStudents).toHaveBeenCalledWith(77);
      expect(res.json).toHaveBeenCalledWith(students);
    });
  });
});
