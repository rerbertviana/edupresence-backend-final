import type { Request } from "express";
import prisma from "../../../../prisma/client";
import { createMockResponse } from "../../../mocks/http.mock";
import { StudentDeviceController } from "../../../../modules/studentDevices/studentDevice.controller";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findUnique: jest.fn(),
    },
    studentDevice: {
      findUnique: jest.fn(),
    },
  },
}));

describe("StudentDeviceController", () => {
  const studentDeviceServiceMock = {
    getDevicesByStudent: jest.fn(),
    getAllDevicesByStudent: jest.fn(),
    registerDevice: jest.fn(),
    updateDeviceStatus: jest.fn(),
    removeDevice: jest.fn(),
  };

  let controller: StudentDeviceController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new StudentDeviceController(studentDeviceServiceMock as any);
  });

  describe("getByStudent", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getByStudent(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return 401 when role is not STUDENT", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getByStudent(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should use logged student id", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 7 });

      const req = {
        user: { userId: 7, role: "STUDENT" },
      } as unknown as Request;
      const res = createMockResponse();

      studentDeviceServiceMock.getDevicesByStudent.mockResolvedValue([]);

      await controller.getByStudent(req, res);

      expect(studentDeviceServiceMock.getDevicesByStudent).toHaveBeenCalledWith(
        7,
      );
      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should return 404 when logged student is not found", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      const req = {
        user: { userId: 10, role: "STUDENT" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getByStudent(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Student not found" });
    });
  });

  describe("getAllByStudent", () => {
    it("should call service with logged student id", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 5 });

      const req = {
        user: { userId: 5, role: "STUDENT" },
      } as unknown as Request;
      const res = createMockResponse();

      studentDeviceServiceMock.getAllDevicesByStudent.mockResolvedValue([]);

      await controller.getAllByStudent(req, res);

      expect(
        studentDeviceServiceMock.getAllDevicesByStudent,
      ).toHaveBeenCalledWith(5);
      expect(res.json).toHaveBeenCalledWith([]);
    });
  });

  describe("create", () => {
    it("should create device and return 201", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 8 });

      const req = {
        user: { userId: 8, role: "STUDENT" },
        body: { deviceHash: "abc123" },
      } as unknown as Request;
      const res = createMockResponse();

      const created = {
        id: 1,
        studentId: 8,
        deviceHash: "abc123",
        isActive: true,
      };
      studentDeviceServiceMock.registerDevice.mockResolvedValue(created);

      await controller.create(req, res);

      expect(studentDeviceServiceMock.registerDevice).toHaveBeenCalledWith(
        8,
        "abc123",
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(created);
    });

    it("should map INVALID_DEVICE_HASH to 400", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 8 });

      const req = {
        user: { userId: 8, role: "STUDENT" },
        body: { deviceHash: "" },
      } as unknown as Request;
      const res = createMockResponse();

      studentDeviceServiceMock.registerDevice.mockRejectedValue(
        new Error("INVALID_DEVICE_HASH"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid device hash" });
    });

    it("should map DEVICE_ALREADY_ACTIVE to 409", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 8 });

      const req = {
        user: { userId: 8, role: "STUDENT" },
        body: { deviceHash: "abc123" },
      } as unknown as Request;
      const res = createMockResponse();

      studentDeviceServiceMock.registerDevice.mockRejectedValue(
        new Error("DEVICE_ALREADY_ACTIVE"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: { isActive: true },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid device id" });
    });

    it("should return 400 when isActive is not boolean", async () => {
      const req = {
        params: { id: "1" },
        body: { isActive: "true" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "isActive must be a boolean",
      });
    });

    it("should return 404 when device does not belong to logged student", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.studentDevice.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        studentId: 99,
      });

      const req = {
        user: { userId: 2, role: "STUDENT" },
        params: { id: "1" },
        body: { isActive: false },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Device not found" });
    });

    it("should update device status", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.studentDevice.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        studentId: 2,
      });

      const req = {
        user: { userId: 2, role: "STUDENT" },
        params: { id: "1" },
        body: { isActive: false },
      } as unknown as Request;
      const res = createMockResponse();

      const updated = { id: 1, studentId: 2, isActive: false };
      studentDeviceServiceMock.updateDeviceStatus.mockResolvedValue(updated);

      await controller.update(req, res);

      expect(studentDeviceServiceMock.updateDeviceStatus).toHaveBeenCalledWith(
        1,
        false,
      );
      expect(res.json).toHaveBeenCalledWith(updated);
    });

    it("should map DEVICE_ALREADY_INACTIVE to 409", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.studentDevice.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        studentId: 2,
      });

      const req = {
        user: { userId: 2, role: "STUDENT" },
        params: { id: "1" },
        body: { isActive: false },
      } as unknown as Request;
      const res = createMockResponse();

      studentDeviceServiceMock.updateDeviceStatus.mockRejectedValue(
        new Error("DEVICE_ALREADY_INACTIVE"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Device is already inactive",
      });
    });
  });

  describe("remove", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.remove(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should return 404 when device does not belong to logged student", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 3 });
      (prisma.studentDevice.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        studentId: 99,
      });

      const req = {
        user: { userId: 3, role: "STUDENT" },
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.remove(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Device not found" });
    });

    it("should remove device", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 3 });
      (prisma.studentDevice.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        studentId: 3,
      });

      const req = {
        user: { userId: 3, role: "STUDENT" },
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      const removed = { id: 1, studentId: 3, isActive: false };
      studentDeviceServiceMock.removeDevice.mockResolvedValue(removed);

      await controller.remove(req, res);

      expect(studentDeviceServiceMock.removeDevice).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(removed);
    });
  });
});
