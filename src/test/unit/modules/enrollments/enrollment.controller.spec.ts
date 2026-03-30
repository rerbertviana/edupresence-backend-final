import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { EnrollmentController } from "../../../../modules/enrollments/enrollment.controller";

describe("EnrollmentController", () => {
  const enrollmentServiceMock = {
    getAllEnrollments: jest.fn(),
    getEnrollmentById: jest.fn(),
    createEnrollment: jest.fn(),
    updateEnrollment: jest.fn(),
    deleteEnrollment: jest.fn(),
  };

  let controller: EnrollmentController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new EnrollmentController(enrollmentServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all enrollments", async () => {
      const enrollments = [{ id: 1 }, { id: 2 }];
      const req = {} as Request;
      const res = createMockResponse();

      enrollmentServiceMock.getAllEnrollments.mockResolvedValue(enrollments);

      await controller.getAll(req, res);

      expect(enrollmentServiceMock.getAllEnrollments).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(enrollments);
    });

    it("should return 500 on unexpected error", async () => {
      const req = {} as Request;
      const res = createMockResponse();

      enrollmentServiceMock.getAllEnrollments.mockRejectedValue(
        new Error("UNKNOWN"),
      );

      await controller.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "Internal server error",
      });
    });
  });

  describe("getById", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid enrollment id",
      });
    });

    it("should return 404 when enrollment is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.getEnrollmentById.mockRejectedValue(
        new Error("ENROLLMENT_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Enrollment not found",
      });
    });

    it("should return enrollment when found", async () => {
      const enrollment = { id: 1 };
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.getEnrollmentById.mockResolvedValue(enrollment);

      await controller.getById(req, res);

      expect(enrollmentServiceMock.getEnrollmentById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(enrollment);
    });
  });

  describe("create", () => {
    it("should return 400 when student id is invalid", async () => {
      const req = {
        body: { studentId: "abc", classSubjectId: 2 },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.createEnrollment.mockRejectedValue(
        new Error("INVALID_STUDENT_ID"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid student id" });
    });

    it("should return 400 when class-subject id is invalid", async () => {
      const req = {
        body: { studentId: 1, classSubjectId: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.createEnrollment.mockRejectedValue(
        new Error("INVALID_CLASS_SUBJECT_ID"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid class-subject id",
      });
    });

    it("should return 404 when student is not found", async () => {
      const req = {
        body: { studentId: 1, classSubjectId: 2 },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.createEnrollment.mockRejectedValue(
        new Error("STUDENT_NOT_FOUND"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Student not found" });
    });

    it("should return 409 when enrollment already exists", async () => {
      const req = {
        body: { studentId: 1, classSubjectId: 2 },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.createEnrollment.mockRejectedValue(
        new Error("ENROLLMENT_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Student is already enrolled in this class-subject",
      });
    });

    it("should return 201 when enrollment is created", async () => {
      const enrollment = { id: 1 };
      const req = {
        body: { studentId: "1", classSubjectId: "2" },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.createEnrollment.mockResolvedValue(enrollment);

      await controller.create(req, res);

      expect(enrollmentServiceMock.createEnrollment).toHaveBeenCalledWith(1, 2);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(enrollment);
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: { studentId: 1, classSubjectId: 2 },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid enrollment id",
      });
    });

    it("should return 404 when enrollment is not found", async () => {
      const req = {
        params: { id: "1" },
        body: { studentId: 1, classSubjectId: 2 },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.updateEnrollment.mockRejectedValue(
        new Error("ENROLLMENT_NOT_FOUND"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Enrollment not found",
      });
    });

    it("should return updated enrollment", async () => {
      const enrollment = { id: 1 };
      const req = {
        params: { id: "1" },
        body: { studentId: "1", classSubjectId: "2" },
      } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.updateEnrollment.mockResolvedValue(enrollment);

      await controller.update(req, res);

      expect(enrollmentServiceMock.updateEnrollment).toHaveBeenCalledWith(
        1,
        1,
        2,
      );
      expect(res.json).toHaveBeenCalledWith(enrollment);
    });
  });

  describe("delete", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid enrollment id",
      });
    });

    it("should return 404 when enrollment is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.deleteEnrollment.mockRejectedValue(
        new Error("ENROLLMENT_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Enrollment not found",
      });
    });

    it("should return 409 when enrollment has dependencies", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.deleteEnrollment.mockRejectedValue(
        new Error("ENROLLMENT_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete enrollment because there are related attendance records linked to it.",
      });
    });

    it("should return 204 when delete succeeds", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      enrollmentServiceMock.deleteEnrollment.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(enrollmentServiceMock.deleteEnrollment).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });
  });
});
