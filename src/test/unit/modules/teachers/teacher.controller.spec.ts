import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { TeacherController } from "../../../../modules/teachers/teacher.controller";

describe("TeacherController", () => {
  const teacherServiceMock = {
    getAllTeachers: jest.fn(),
    getTeacherById: jest.fn(),
    createTeacher: jest.fn(),
    updateTeacher: jest.fn(),
    deleteTeacher: jest.fn(),
    createUserAndTeacher: jest.fn(),
  };

  let controller: TeacherController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new TeacherController(teacherServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all teachers", async () => {
      const req = {} as Request;
      const res = createMockResponse();

      teacherServiceMock.getAllTeachers.mockResolvedValue([]);

      await controller.getAll(req, res);

      expect(teacherServiceMock.getAllTeachers).toHaveBeenCalled();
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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid teacher id" });
    });

    it("should return teacher", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      const teacher = { id: 1 };
      teacherServiceMock.getTeacherById.mockResolvedValue(teacher);

      await controller.getById(req, res);

      expect(teacherServiceMock.getTeacherById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(teacher);
    });

    it("should map TEACHER_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.getTeacherById.mockRejectedValue(
        new Error("TEACHER_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Teacher not found" });
    });
  });

  describe("create", () => {
    it("should create teacher and return 201", async () => {
      const req = {
        body: {
          userId: "1",
          siapeCode: "123456",
          teachingArea: "Matemática",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const teacher = { id: 1 };
      teacherServiceMock.createTeacher.mockResolvedValue(teacher);

      await controller.create(req, res);

      expect(teacherServiceMock.createTeacher).toHaveBeenCalledWith(
        1,
        "123456",
        "Matemática",
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(teacher);
    });

    it("should map INVALID_USER_ID to 400", async () => {
      const req = {
        body: {
          userId: "abc",
          siapeCode: "123456",
          teachingArea: "Matemática",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createTeacher.mockRejectedValue(
        new Error("INVALID_USER_ID"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid user id" });
    });

    it("should map USER_NOT_FOUND to 404", async () => {
      const req = {
        body: {
          userId: "1",
          siapeCode: "123456",
          teachingArea: "Matemática",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createTeacher.mockRejectedValue(
        new Error("USER_NOT_FOUND"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("should map USER_NOT_TEACHER to 400", async () => {
      const req = {
        body: {
          userId: "1",
          siapeCode: "123456",
          teachingArea: "Matemática",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createTeacher.mockRejectedValue(
        new Error("USER_NOT_TEACHER"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "User role must be TEACHER to create a teacher",
      });
    });

    it("should map TEACHER_ALREADY_EXISTS to 409", async () => {
      const req = {
        body: {
          userId: "1",
          siapeCode: "123456",
          teachingArea: "Matemática",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createTeacher.mockRejectedValue(
        new Error("TEACHER_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Teacher already exists for this user",
      });
    });

    it("should map TEACHER_SIAPE_ALREADY_EXISTS to 409", async () => {
      const req = {
        body: {
          userId: "1",
          siapeCode: "123456",
          teachingArea: "Matemática",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createTeacher.mockRejectedValue(
        new Error("TEACHER_SIAPE_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "SIAPE code already exists",
      });
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: { siapeCode: "123456", teachingArea: "Matemática" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid teacher id" });
    });

    it("should update teacher", async () => {
      const req = {
        params: { id: "1" },
        body: { siapeCode: "654321", teachingArea: "Física" },
      } as unknown as Request;
      const res = createMockResponse();

      const teacher = { id: 1 };
      teacherServiceMock.updateTeacher.mockResolvedValue(teacher);

      await controller.update(req, res);

      expect(teacherServiceMock.updateTeacher).toHaveBeenCalledWith(
        1,
        "654321",
        "Física",
      );
      expect(res.json).toHaveBeenCalledWith(teacher);
    });

    it("should map TEACHER_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
        body: { siapeCode: "654321", teachingArea: "Física" },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.updateTeacher.mockRejectedValue(
        new Error("TEACHER_NOT_FOUND"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Teacher not found" });
    });

    it("should map TEACHER_SIAPE_ALREADY_EXISTS to 409", async () => {
      const req = {
        params: { id: "1" },
        body: { siapeCode: "654321", teachingArea: "Física" },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.updateTeacher.mockRejectedValue(
        new Error("TEACHER_SIAPE_ALREADY_EXISTS"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "SIAPE code already exists",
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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid teacher id" });
    });

    it("should delete teacher and return 204", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.deleteTeacher.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(teacherServiceMock.deleteTeacher).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it("should map TEACHER_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.deleteTeacher.mockRejectedValue(
        new Error("TEACHER_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Teacher not found" });
    });

    it("should map TEACHER_HAS_DEPENDENCIES to 409", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.deleteTeacher.mockRejectedValue(
        new Error("TEACHER_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete teacher because there are class subjects or justifications linked to it.",
      });
    });
  });

  describe("createWithUser", () => {
    it("should create user + teacher and return 201", async () => {
      const req = {
        body: {
          fullName: "Professor X",
          email: "prof@email.com",
          password: "123456",
          siapeCode: "999999",
          teachingArea: "Computação",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const result = {
        user: { id: 1 },
        teacher: { id: 1 },
      };

      teacherServiceMock.createUserAndTeacher.mockResolvedValue(result);

      await controller.createWithUser(req, res);

      expect(teacherServiceMock.createUserAndTeacher).toHaveBeenCalledWith(
        "Professor X",
        "prof@email.com",
        "123456",
        "999999",
        "Computação",
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(result);
    });

    it("should map EMAIL_ALREADY_IN_USE to 409", async () => {
      const req = {
        body: {
          fullName: "Professor X",
          email: "prof@email.com",
          password: "123456",
          siapeCode: "999999",
          teachingArea: "Computação",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createUserAndTeacher.mockRejectedValue(
        new Error("EMAIL_ALREADY_IN_USE"),
      );

      await controller.createWithUser(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Email is already in use",
      });
    });

    it("should map TEACHER_SIAPE_ALREADY_EXISTS to 409", async () => {
      const req = {
        body: {
          fullName: "Professor X",
          email: "prof@email.com",
          password: "123456",
          siapeCode: "999999",
          teachingArea: "Computação",
        },
      } as unknown as Request;
      const res = createMockResponse();

      teacherServiceMock.createUserAndTeacher.mockRejectedValue(
        new Error("TEACHER_SIAPE_ALREADY_EXISTS"),
      );

      await controller.createWithUser(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "SIAPE code already exists",
      });
    });
  });
});
