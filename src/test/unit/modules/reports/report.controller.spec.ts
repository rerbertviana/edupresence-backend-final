import type { Request } from "express";
import prisma from "../../../../prisma/client";
import { createMockResponse } from "../../../mocks/http.mock";
import { ReportController } from "../../../../modules/reports/report.controller";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findUnique: jest.fn(),
    },
    teacher: {
      findUnique: jest.fn(),
    },
  },
}));

describe("ReportController", () => {
  const reportServiceMock = {
    getStudentAttendanceSummary: jest.fn(),
    getStudentAttendanceTimeSeries: jest.fn(),
    getClassAttendanceSummary: jest.fn(),
    getTeacherAttendanceSummary: jest.fn(),
    getTeacherAttendanceTimeSeries: jest.fn(),
    getTeacherTopAbsentStudents: jest.fn(),
    getAdminOverview: jest.fn(),
    getAdminCourseAttendanceSummary: jest.fn(),
    getAdminLowestAttendanceClasses: jest.fn(),
  };

  let controller: ReportController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ReportController(reportServiceMock as any);
  });

  describe("getStudentAttendanceSummary", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getStudentAttendanceSummary(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should use logged student id when role is STUDENT", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 7 });

      const req = {
        user: { userId: 7, role: "STUDENT" },
        params: { studentId: "999" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getStudentAttendanceSummary.mockResolvedValue([]);

      await controller.getStudentAttendanceSummary(req, res);

      expect(
        reportServiceMock.getStudentAttendanceSummary,
      ).toHaveBeenCalledWith(7, undefined, undefined, true);
      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should use route param when role is not STUDENT", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { studentId: "12" },
        query: { onlyClosed: "false", from: "2026-01-01", to: "2026-01-31" },
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getStudentAttendanceSummary.mockResolvedValue([]);

      await controller.getStudentAttendanceSummary(req, res);

      expect(
        reportServiceMock.getStudentAttendanceSummary,
      ).toHaveBeenCalledWith(12, "2026-01-01", "2026-01-31", false);
    });
  });

  describe("getStudentAttendanceTimeSeries", () => {
    it("should map INVALID_DATE to 400", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { studentId: "1" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getStudentAttendanceTimeSeries.mockRejectedValue(
        new Error("INVALID_DATE"),
      );

      await controller.getStudentAttendanceTimeSeries(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid date filter",
      });
    });
  });

  describe("getClassAttendanceSummary", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getClassAttendanceSummary(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should call service with parsed params", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { classId: "3" },
        query: { onlyClosed: "false" },
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getClassAttendanceSummary.mockResolvedValue([]);

      await controller.getClassAttendanceSummary(req, res);

      expect(reportServiceMock.getClassAttendanceSummary).toHaveBeenCalledWith(
        3,
        undefined,
        undefined,
        false,
      );
    });
  });

  describe("getTeacherAttendanceSummary", () => {
    it("should use logged teacher id for TEACHER role", async () => {
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 15 });

      const req = {
        user: { userId: 15, role: "TEACHER" },
        params: { teacherId: "999" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getTeacherAttendanceSummary.mockResolvedValue([]);

      await controller.getTeacherAttendanceSummary(req, res);

      expect(
        reportServiceMock.getTeacherAttendanceSummary,
      ).toHaveBeenCalledWith(15, undefined, undefined, true);
    });
  });

  describe("getTeacherAttendanceTimeSeries", () => {
    it("should map INVALID_TEACHER_ID to 400", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { teacherId: "abc" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getTeacherAttendanceTimeSeries.mockRejectedValue(
        new Error("INVALID_TEACHER_ID"),
      );

      await controller.getTeacherAttendanceTimeSeries(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe("getTeacherTopAbsentStudents", () => {
    it("should parse limit and filters correctly", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { teacherId: "9" },
        query: {
          limit: "3",
          classId: "5",
          classSubjectId: "10",
          onlyClosed: "false",
        },
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getTeacherTopAbsentStudents.mockResolvedValue([]);

      await controller.getTeacherTopAbsentStudents(req, res);

      expect(
        reportServiceMock.getTeacherTopAbsentStudents,
      ).toHaveBeenCalledWith(9, undefined, undefined, false, 3, 5, 10);
    });

    it("should clamp invalid limit to fallback", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { teacherId: "9" },
        query: { limit: "-1" },
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getTeacherTopAbsentStudents.mockResolvedValue([]);

      await controller.getTeacherTopAbsentStudents(req, res);

      expect(
        reportServiceMock.getTeacherTopAbsentStudents,
      ).toHaveBeenCalledWith(
        9,
        undefined,
        undefined,
        true,
        10,
        undefined,
        undefined,
      );
    });
  });

  describe("getAdminOverview", () => {
    it("should return 403 when user is not ADMIN", async () => {
      const req = {
        user: { userId: 1, role: "TEACHER" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getAdminOverview(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: "Forbidden" });
    });

    it("should call service for ADMIN", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        query: { from: "2026-01-01", to: "2026-01-31", onlyClosed: "false" },
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getAdminOverview.mockResolvedValue({ totalRecords: 0 });

      await controller.getAdminOverview(req, res);

      expect(reportServiceMock.getAdminOverview).toHaveBeenCalledWith(
        "2026-01-01",
        "2026-01-31",
        false,
      );
      expect(res.json).toHaveBeenCalledWith({ totalRecords: 0 });
    });
  });

  describe("getAdminCourseAttendanceSummary", () => {
    it("should return 403 when user is not ADMIN", async () => {
      const req = {
        user: { userId: 1, role: "STUDENT" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getAdminCourseAttendanceSummary(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });

  describe("getAdminLowestAttendanceClasses", () => {
    it("should use default limit 5", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        query: {},
      } as unknown as Request;
      const res = createMockResponse();

      reportServiceMock.getAdminLowestAttendanceClasses.mockResolvedValue([]);

      await controller.getAdminLowestAttendanceClasses(req, res);

      expect(
        reportServiceMock.getAdminLowestAttendanceClasses,
      ).toHaveBeenCalledWith(undefined, undefined, true, 5);
    });
  });
});
