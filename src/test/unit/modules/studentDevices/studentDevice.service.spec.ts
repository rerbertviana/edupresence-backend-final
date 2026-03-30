import prisma from "../../../../prisma/client";
import { StudentDeviceService } from "../../../../modules/studentDevices/studentDevice.service";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findUnique: jest.fn(),
    },
  },
}));

describe("StudentDeviceService", () => {
  const studentDeviceRepositoryMock = {
    findActiveByStudent: jest.fn(),
    findAllByStudent: jest.fn(),
    findByStudentAndHash: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    setActive: jest.fn(),
  };

  let service: StudentDeviceService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new StudentDeviceService(studentDeviceRepositoryMock as any);
  });

  describe("getDevicesByStudent", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.getDevicesByStudent(0)).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getDevicesByStudent(1)).rejects.toThrow(
        "STUDENT_NOT_FOUND",
      );
    });

    it("should return active devices", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentDeviceRepositoryMock.findActiveByStudent.mockResolvedValue([
        { id: 10, studentId: 1, isActive: true },
      ]);

      const result = await service.getDevicesByStudent(1);

      expect(
        studentDeviceRepositoryMock.findActiveByStudent,
      ).toHaveBeenCalledWith(1);
      expect(result).toEqual([{ id: 10, studentId: 1, isActive: true }]);
    });
  });

  describe("getAllDevicesByStudent", () => {
    it("should return all devices", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentDeviceRepositoryMock.findAllByStudent.mockResolvedValue([
        { id: 10, studentId: 1, isActive: true },
        { id: 11, studentId: 1, isActive: false },
      ]);

      const result = await service.getAllDevicesByStudent(1);

      expect(studentDeviceRepositoryMock.findAllByStudent).toHaveBeenCalledWith(
        1,
      );
      expect(result).toHaveLength(2);
    });
  });

  describe("registerDevice", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.registerDevice(0, "hash")).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw INVALID_DEVICE_HASH when hash is empty", async () => {
      await expect(service.registerDevice(1, "   ")).rejects.toThrow(
        "INVALID_DEVICE_HASH",
      );
    });

    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.registerDevice(1, "hash")).rejects.toThrow(
        "STUDENT_NOT_FOUND",
      );
    });

    it("should create a new device when there is no existing one", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentDeviceRepositoryMock.findByStudentAndHash.mockResolvedValue(null);
      studentDeviceRepositoryMock.create.mockResolvedValue({
        id: 10,
        studentId: 1,
        deviceHash: "abc",
        isActive: true,
      });

      const result = await service.registerDevice(1, "abc");

      expect(
        studentDeviceRepositoryMock.findByStudentAndHash,
      ).toHaveBeenCalledWith(1, "abc");
      expect(studentDeviceRepositoryMock.create).toHaveBeenCalledWith(1, "abc");
      expect(result).toEqual({
        id: 10,
        studentId: 1,
        deviceHash: "abc",
        isActive: true,
      });
    });

    it("should reactivate device when existing device is inactive", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentDeviceRepositoryMock.findByStudentAndHash.mockResolvedValue({
        id: 10,
        studentId: 1,
        deviceHash: "abc",
        isActive: false,
      });
      studentDeviceRepositoryMock.setActive.mockResolvedValue({
        id: 10,
        studentId: 1,
        deviceHash: "abc",
        isActive: true,
      });

      const result = await service.registerDevice(1, "abc");

      expect(studentDeviceRepositoryMock.setActive).toHaveBeenCalledWith(
        10,
        true,
      );
      expect(result.isActive).toBe(true);
    });

    it("should throw DEVICE_ALREADY_ACTIVE when device already exists and is active", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentDeviceRepositoryMock.findByStudentAndHash.mockResolvedValue({
        id: 10,
        studentId: 1,
        deviceHash: "abc",
        isActive: true,
      });

      await expect(service.registerDevice(1, "abc")).rejects.toThrow(
        "DEVICE_ALREADY_ACTIVE",
      );
    });
  });

  describe("removeDevice", () => {
    it("should throw INVALID_DEVICE_ID when deviceId is invalid", async () => {
      await expect(service.removeDevice(0)).rejects.toThrow(
        "INVALID_DEVICE_ID",
      );
    });

    it("should throw DEVICE_NOT_FOUND when device does not exist", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.removeDevice(1)).rejects.toThrow("DEVICE_NOT_FOUND");
    });

    it("should return existing device when it is already inactive", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue({
        id: 1,
        isActive: false,
      });

      const result = await service.removeDevice(1);

      expect(studentDeviceRepositoryMock.setActive).not.toHaveBeenCalled();
      expect(result).toEqual({ id: 1, isActive: false });
    });

    it("should deactivate active device", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue({
        id: 1,
        isActive: true,
      });
      studentDeviceRepositoryMock.setActive.mockResolvedValue({
        id: 1,
        isActive: false,
      });

      const result = await service.removeDevice(1);

      expect(studentDeviceRepositoryMock.setActive).toHaveBeenCalledWith(
        1,
        false,
      );
      expect(result).toEqual({ id: 1, isActive: false });
    });
  });

  describe("updateDeviceStatus", () => {
    it("should throw INVALID_DEVICE_ID when deviceId is invalid", async () => {
      await expect(service.updateDeviceStatus(0, true)).rejects.toThrow(
        "INVALID_DEVICE_ID",
      );
    });

    it("should throw DEVICE_NOT_FOUND when device does not exist", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.updateDeviceStatus(1, true)).rejects.toThrow(
        "DEVICE_NOT_FOUND",
      );
    });

    it("should throw DEVICE_ALREADY_ACTIVE when status is unchanged as active", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue({
        id: 1,
        isActive: true,
      });

      await expect(service.updateDeviceStatus(1, true)).rejects.toThrow(
        "DEVICE_ALREADY_ACTIVE",
      );
    });

    it("should throw DEVICE_ALREADY_INACTIVE when status is unchanged as inactive", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue({
        id: 1,
        isActive: false,
      });

      await expect(service.updateDeviceStatus(1, false)).rejects.toThrow(
        "DEVICE_ALREADY_INACTIVE",
      );
    });

    it("should update device status", async () => {
      studentDeviceRepositoryMock.findById.mockResolvedValue({
        id: 1,
        isActive: false,
      });
      studentDeviceRepositoryMock.setActive.mockResolvedValue({
        id: 1,
        isActive: true,
      });

      const result = await service.updateDeviceStatus(1, true);

      expect(studentDeviceRepositoryMock.setActive).toHaveBeenCalledWith(
        1,
        true,
      );
      expect(result).toEqual({ id: 1, isActive: true });
    });
  });
});
