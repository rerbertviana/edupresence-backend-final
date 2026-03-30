import prisma from "../../../../prisma/client";
import { EnrollmentService } from "../../../../modules/enrollments/enrollment.service";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    student: {
      findUnique: jest.fn(),
    },
    classSubject: {
      findUnique: jest.fn(),
    },
    attendance: {
      findFirst: jest.fn(),
    },
  },
}));

describe("EnrollmentService", () => {
  const enrollmentRepositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let service: EnrollmentService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EnrollmentService(enrollmentRepositoryMock as any);
  });

  describe("getAllEnrollments", () => {
    it("should return all enrollments", async () => {
      const enrollments = [{ id: 1 }, { id: 2 }];

      enrollmentRepositoryMock.findAll.mockResolvedValue(enrollments);

      const result = await service.getAllEnrollments();

      expect(enrollmentRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(enrollments);
    });
  });

  describe("getEnrollmentById", () => {
    it("should return enrollment when found", async () => {
      const enrollment = { id: 1 };

      enrollmentRepositoryMock.findById.mockResolvedValue(enrollment);

      const result = await service.getEnrollmentById(1);

      expect(enrollmentRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(enrollment);
    });

    it("should throw ENROLLMENT_NOT_FOUND when not found", async () => {
      enrollmentRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getEnrollmentById(1)).rejects.toThrow(
        "ENROLLMENT_NOT_FOUND",
      );
    });
  });

  describe("createEnrollment", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.createEnrollment(0, 1)).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw INVALID_CLASS_SUBJECT_ID when classSubjectId is invalid", async () => {
      await expect(service.createEnrollment(1, 0)).rejects.toThrow(
        "INVALID_CLASS_SUBJECT_ID",
      );
    });

    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createEnrollment(1, 2)).rejects.toThrow(
        "STUDENT_NOT_FOUND",
      );
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when class-subject does not exist", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createEnrollment(1, 2)).rejects.toThrow(
        "CLASS_SUBJECT_NOT_FOUND",
      );
    });

    it("should throw STUDENT_COURSE_MISMATCH when courses differ", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        class: {
          courseId: 20,
        },
      });

      await expect(service.createEnrollment(1, 2)).rejects.toThrow(
        "STUDENT_COURSE_MISMATCH",
      );
    });

    it("should create enrollment successfully", async () => {
      const enrollment = { id: 1 };

      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        class: {
          courseId: 10,
        },
      });
      enrollmentRepositoryMock.create.mockResolvedValue(enrollment);

      const result = await service.createEnrollment(1, 2);

      expect(enrollmentRepositoryMock.create).toHaveBeenCalledWith(1, 2);
      expect(result).toEqual(enrollment);
    });

    it("should throw ENROLLMENT_ALREADY_EXISTS when repository throws P2002", async () => {
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        class: {
          courseId: 10,
        },
      });
      enrollmentRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(service.createEnrollment(1, 2)).rejects.toThrow(
        "ENROLLMENT_ALREADY_EXISTS",
      );
    });
  });

  describe("updateEnrollment", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.updateEnrollment(1, 0, 1)).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw INVALID_CLASS_SUBJECT_ID when classSubjectId is invalid", async () => {
      await expect(service.updateEnrollment(1, 1, 0)).rejects.toThrow(
        "INVALID_CLASS_SUBJECT_ID",
      );
    });

    it("should throw ENROLLMENT_NOT_FOUND when enrollment does not exist", async () => {
      jest
        .spyOn(service, "getEnrollmentById")
        .mockRejectedValue(new Error("ENROLLMENT_NOT_FOUND"));

      await expect(service.updateEnrollment(1, 1, 2)).rejects.toThrow(
        "ENROLLMENT_NOT_FOUND",
      );
    });

    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      jest
        .spyOn(service, "getEnrollmentById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.student.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.updateEnrollment(1, 1, 2)).rejects.toThrow(
        "STUDENT_NOT_FOUND",
      );
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when class-subject does not exist", async () => {
      jest
        .spyOn(service, "getEnrollmentById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.updateEnrollment(1, 1, 2)).rejects.toThrow(
        "CLASS_SUBJECT_NOT_FOUND",
      );
    });

    it("should throw STUDENT_COURSE_MISMATCH when courses differ", async () => {
      jest
        .spyOn(service, "getEnrollmentById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        class: {
          courseId: 20,
        },
      });

      await expect(service.updateEnrollment(1, 1, 2)).rejects.toThrow(
        "STUDENT_COURSE_MISMATCH",
      );
    });

    it("should update enrollment successfully", async () => {
      const enrollment = { id: 1 };

      jest
        .spyOn(service, "getEnrollmentById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        class: {
          courseId: 10,
        },
      });
      enrollmentRepositoryMock.update.mockResolvedValue(enrollment);

      const result = await service.updateEnrollment(1, 1, 2);

      expect(enrollmentRepositoryMock.update).toHaveBeenCalledWith(1, 1, 2);
      expect(result).toEqual(enrollment);
    });

    it("should throw ENROLLMENT_ALREADY_EXISTS when repository throws P2002", async () => {
      jest
        .spyOn(service, "getEnrollmentById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.student.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        courseId: 10,
      });
      (prisma.classSubject.findUnique as jest.Mock).mockResolvedValue({
        id: 2,
        class: {
          courseId: 10,
        },
      });
      enrollmentRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(service.updateEnrollment(1, 1, 2)).rejects.toThrow(
        "ENROLLMENT_ALREADY_EXISTS",
      );
    });
  });

  describe("deleteEnrollment", () => {
    it("should throw ENROLLMENT_HAS_DEPENDENCIES when attendance already exists", async () => {
      jest.spyOn(service, "getEnrollmentById").mockResolvedValue({
        id: 1,
        studentId: 1,
        classSubjectId: 2,
      } as any);

      (prisma.attendance.findFirst as jest.Mock).mockResolvedValue({ id: 99 });

      await expect(service.deleteEnrollment(1)).rejects.toThrow(
        "ENROLLMENT_HAS_DEPENDENCIES",
      );
    });

    it("should delete enrollment successfully when no dependencies exist", async () => {
      jest.spyOn(service, "getEnrollmentById").mockResolvedValue({
        id: 1,
        studentId: 1,
        classSubjectId: 2,
      } as any);

      (prisma.attendance.findFirst as jest.Mock).mockResolvedValue(null);
      enrollmentRepositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteEnrollment(1);

      expect(enrollmentRepositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should throw ENROLLMENT_HAS_DEPENDENCIES when repository throws P2003", async () => {
      jest.spyOn(service, "getEnrollmentById").mockResolvedValue({
        id: 1,
        studentId: 1,
        classSubjectId: 2,
      } as any);

      (prisma.attendance.findFirst as jest.Mock).mockResolvedValue(null);
      enrollmentRepositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteEnrollment(1)).rejects.toThrow(
        "ENROLLMENT_HAS_DEPENDENCIES",
      );
    });
  });
});
