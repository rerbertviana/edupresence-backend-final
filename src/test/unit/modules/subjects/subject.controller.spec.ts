import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { SubjectController } from "../../../../modules/subjects/subject.controller";

describe("SubjectController", () => {
  const subjectServiceMock = {
    getAllSubjects: jest.fn(),
    getSubjectById: jest.fn(),
    createSubject: jest.fn(),
    updateSubject: jest.fn(),
    deleteSubject: jest.fn(),
  };

  let controller: SubjectController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new SubjectController(subjectServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all subjects", async () => {
      const req = {} as Request;
      const res = createMockResponse();

      subjectServiceMock.getAllSubjects.mockResolvedValue([]);

      await controller.getAll(req, res);

      expect(subjectServiceMock.getAllSubjects).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith([]);
    });
  });

  describe("getById", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid subject id" });
    });

    it("should return subject", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      const subject = { id: 1, name: "Algoritmos" };
      subjectServiceMock.getSubjectById.mockResolvedValue(subject);

      await controller.getById(req, res);

      expect(subjectServiceMock.getSubjectById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(subject);
    });

    it("should map SUBJECT_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.getSubjectById.mockRejectedValue(
        new Error("SUBJECT_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Subject not found" });
    });
  });

  describe("create", () => {
    it("should create subject and return 201", async () => {
      const req = {
        body: {
          name: "Algoritmos",
          workload: "80",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const subject = { id: 1, name: "Algoritmos", workload: 80 };
      subjectServiceMock.createSubject.mockResolvedValue(subject);

      await controller.create(req, res);

      expect(subjectServiceMock.createSubject).toHaveBeenCalledWith(
        "Algoritmos",
        80,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(subject);
    });

    it("should map INVALID_NAME to 400", async () => {
      const req = {
        body: {
          name: "",
          workload: "80",
        },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.createSubject.mockRejectedValue(
        new Error("INVALID_NAME"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid subject name",
      });
    });

    it("should map INVALID_WORKLOAD to 400", async () => {
      const req = {
        body: {
          name: "Algoritmos",
          workload: "0",
        },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.createSubject.mockRejectedValue(
        new Error("INVALID_WORKLOAD"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid subject workload",
      });
    });

    it("should map SUBJECT_NAME_ALREADY_EXISTS to 409", async () => {
      const req = {
        body: {
          name: "Algoritmos",
          workload: "80",
        },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.createSubject.mockRejectedValue(
        new Error("SUBJECT_NAME_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Subject name already exists",
      });
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: {
          name: "Algoritmos",
          workload: "80",
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid subject id" });
    });

    it("should update subject", async () => {
      const req = {
        params: { id: "1" },
        body: {
          name: "Estruturas de Dados",
          workload: "60",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const subject = { id: 1, name: "Estruturas de Dados", workload: 60 };
      subjectServiceMock.updateSubject.mockResolvedValue(subject);

      await controller.update(req, res);

      expect(subjectServiceMock.updateSubject).toHaveBeenCalledWith(
        1,
        "Estruturas de Dados",
        60,
      );
      expect(res.json).toHaveBeenCalledWith(subject);
    });

    it("should map SUBJECT_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
        body: {
          name: "Algoritmos",
          workload: "80",
        },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.updateSubject.mockRejectedValue(
        new Error("SUBJECT_NOT_FOUND"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Subject not found" });
    });

    it("should map SUBJECT_NAME_ALREADY_EXISTS to 409", async () => {
      const req = {
        params: { id: "1" },
        body: {
          name: "Algoritmos",
          workload: "80",
        },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.updateSubject.mockRejectedValue(
        new Error("SUBJECT_NAME_ALREADY_EXISTS"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Subject name already exists",
      });
    });
  });

  describe("delete", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid subject id" });
    });

    it("should delete subject and return 204", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.deleteSubject.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(subjectServiceMock.deleteSubject).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it("should map SUBJECT_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.deleteSubject.mockRejectedValue(
        new Error("SUBJECT_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Subject not found" });
    });

    it("should map SUBJECT_HAS_DEPENDENCIES to 409", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      subjectServiceMock.deleteSubject.mockRejectedValue(
        new Error("SUBJECT_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete subject because there are class-subject relations linked to it.",
      });
    });
  });
});
