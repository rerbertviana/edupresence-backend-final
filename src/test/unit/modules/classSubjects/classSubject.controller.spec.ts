import type { Request } from "express";
import prisma from "../../../../prisma/client";
import { createMockResponse } from "../../../mocks/http.mock";
import { ClassSubjectController } from "../../../../modules/classSubjects/classSubject.controller";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    teacher: {
      findFirst: jest.fn(),
    },
  },
}));

describe("ClassSubjectController", () => {
  const classSubjectServiceMock = {
    getAllClassSubjects: jest.fn(),
    getClassSubjectsByCourseId: jest.fn(),
    getClassSubjectById: jest.fn(),
    getClassSubjectsByTeacher: jest.fn(),
    createClassSubject: jest.fn(),
    updateClassSubject: jest.fn(),
    deleteClassSubject: jest.fn(),
  };

  let controller: ClassSubjectController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ClassSubjectController(classSubjectServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all class-subjects when courseId is not provided", async () => {
      const req = { query: {} } as unknown as Request;
      const res = createMockResponse();
      const data = [{ id: 1 }];

      classSubjectServiceMock.getAllClassSubjects.mockResolvedValue(data);

      await controller.getAll(req, res);

      expect(classSubjectServiceMock.getAllClassSubjects).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(data);
    });

    it("should return class-subjects filtered by courseId", async () => {
      const req = { query: { courseId: "10" } } as unknown as Request;
      const res = createMockResponse();
      const data = [{ id: 1 }];

      classSubjectServiceMock.getClassSubjectsByCourseId.mockResolvedValue(
        data,
      );

      await controller.getAll(req, res);

      expect(
        classSubjectServiceMock.getClassSubjectsByCourseId,
      ).toHaveBeenCalledWith(10);
      expect(res.json).toHaveBeenCalledWith(data);
    });

    it("should return 400 when courseId is invalid", async () => {
      const req = { query: { courseId: "abc" } } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.getClassSubjectsByCourseId.mockRejectedValue(
        new Error("INVALID_COURSE_ID"),
      );

      await controller.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid course id" });
    });
  });

  describe("getById", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid class-subject id",
      });
    });

    it("should return 404 when class-subject is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.getClassSubjectById.mockRejectedValue(
        new Error("CLASS_SUBJECT_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Class-subject not found",
      });
    });

    it("should return class-subject when found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();
      const data = { id: 1 };

      classSubjectServiceMock.getClassSubjectById.mockResolvedValue(data);

      await controller.getById(req, res);

      expect(classSubjectServiceMock.getClassSubjectById).toHaveBeenCalledWith(
        1,
      );
      expect(res.json).toHaveBeenCalledWith(data);
    });
  });

  describe("getByLoggedTeacher", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getByLoggedTeacher(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return 403 when user is not TEACHER", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getByLoggedTeacher(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        message: "Only teachers can view their class-subjects",
      });
    });

    it("should return 401 when logged teacher is not found", async () => {
      (prisma.teacher.findFirst as jest.Mock).mockResolvedValue(null);

      const req = {
        user: { userId: 1, role: "TEACHER" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getByLoggedTeacher(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return class-subjects for logged teacher", async () => {
      const data = [{ id: 1 }];

      (prisma.teacher.findFirst as jest.Mock).mockResolvedValue({ id: 7 });

      const req = {
        user: { userId: 1, role: "TEACHER" },
      } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.getClassSubjectsByTeacher.mockResolvedValue(data);

      await controller.getByLoggedTeacher(req, res);

      expect(
        classSubjectServiceMock.getClassSubjectsByTeacher,
      ).toHaveBeenCalledWith(7);
      expect(res.json).toHaveBeenCalledWith(data);
    });
  });

  describe("create", () => {
    it("should return 400 when class id is invalid", async () => {
      const req = {
        body: { classId: "abc", subjectId: 2, teacherId: 3 },
      } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.createClassSubject.mockRejectedValue(
        new Error("INVALID_CLASS_ID"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid class id" });
    });

    it("should return 409 when class-subject already exists", async () => {
      const req = {
        body: { classId: 1, subjectId: 2, teacherId: 3 },
      } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.createClassSubject.mockRejectedValue(
        new Error("CLASS_SUBJECT_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "This combination of class, subject and teacher already exists",
      });
    });

    it("should return 201 when class-subject is created", async () => {
      const req = {
        body: { classId: "1", subjectId: "2", teacherId: "3" },
      } as unknown as Request;
      const res = createMockResponse();
      const data = { id: 1 };

      classSubjectServiceMock.createClassSubject.mockResolvedValue(data);

      await controller.create(req, res);

      expect(classSubjectServiceMock.createClassSubject).toHaveBeenCalledWith(
        1,
        2,
        3,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(data);
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: { classId: 1, subjectId: 2, teacherId: 3 },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid class-subject id",
      });
    });

    it("should return 404 when class-subject is not found", async () => {
      const req = {
        params: { id: "1" },
        body: { classId: 1, subjectId: 2, teacherId: 3 },
      } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.updateClassSubject.mockRejectedValue(
        new Error("CLASS_SUBJECT_NOT_FOUND"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Class-subject not found",
      });
    });

    it("should return updated class-subject", async () => {
      const req = {
        params: { id: "1" },
        body: { classId: "1", subjectId: "2", teacherId: "3" },
      } as unknown as Request;
      const res = createMockResponse();
      const data = { id: 1 };

      classSubjectServiceMock.updateClassSubject.mockResolvedValue(data);

      await controller.update(req, res);

      expect(classSubjectServiceMock.updateClassSubject).toHaveBeenCalledWith(
        1,
        1,
        2,
        3,
      );
      expect(res.json).toHaveBeenCalledWith(data);
    });
  });

  describe("delete", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid class-subject id",
      });
    });

    it("should return 404 when class-subject is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.deleteClassSubject.mockRejectedValue(
        new Error("CLASS_SUBJECT_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: "Class-subject not found",
      });
    });

    it("should return 409 when class-subject has dependencies", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.deleteClassSubject.mockRejectedValue(
        new Error("CLASS_SUBJECT_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete class-subject because there are lessons linked to it.",
      });
    });

    it("should return 204 when delete succeeds", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classSubjectServiceMock.deleteClassSubject.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(classSubjectServiceMock.deleteClassSubject).toHaveBeenCalledWith(
        1,
      );
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });
  });
});
