import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { StudentController } from "../../../../modules/students/student.controller";

describe("StudentController", () => {
  const studentServiceMock = {
    getAllStudents: jest.fn(),
    getStudentsByCourseId: jest.fn(),
    getStudentById: jest.fn(),
    createStudent: jest.fn(),
    updateStudent: jest.fn(),
    deleteStudent: jest.fn(),
    createUserAndStudent: jest.fn(),
  };

  let controller: StudentController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new StudentController(studentServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all students when courseId is not provided", async () => {
      const req = { query: {} } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.getAllStudents.mockResolvedValue([]);

      await controller.getAll(req, res);

      expect(studentServiceMock.getAllStudents).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should filter by courseId when query param is provided", async () => {
      const req = {
        query: { courseId: "2" },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.getStudentsByCourseId.mockResolvedValue([]);

      await controller.getAll(req, res);

      expect(studentServiceMock.getStudentsByCourseId).toHaveBeenCalledWith(2);
      expect(res.json).toHaveBeenCalledWith([]);
    });

    it("should map INVALID_COURSE_ID to 400", async () => {
      const req = {
        query: { courseId: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.getStudentsByCourseId.mockRejectedValue(
        new Error("INVALID_COURSE_ID"),
      );

      await controller.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid course id" });
    });

    it("should map COURSE_NOT_FOUND to 404", async () => {
      const req = {
        query: { courseId: "10" },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.getStudentsByCourseId.mockRejectedValue(
        new Error("COURSE_NOT_FOUND"),
      );

      await controller.getAll(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Course not found" });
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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid student id" });
    });

    it("should return student", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      const student = { id: 1 };
      studentServiceMock.getStudentById.mockResolvedValue(student);

      await controller.getById(req, res);

      expect(studentServiceMock.getStudentById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(student);
    });

    it("should map STUDENT_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.getStudentById.mockRejectedValue(
        new Error("STUDENT_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Student not found" });
    });
  });

  describe("create", () => {
    it("should create student and return 201", async () => {
      const req = {
        body: {
          userId: "1",
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "3",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const student = { id: 1 };
      studentServiceMock.createStudent.mockResolvedValue(student);

      await controller.create(req, res);

      expect(studentServiceMock.createStudent).toHaveBeenCalledWith(
        1,
        "2025001",
        2,
        3,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(student);
    });

    it("should map USER_NOT_FOUND to 404", async () => {
      const req = {
        body: {
          userId: "1",
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "3",
        },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.createStudent.mockRejectedValue(
        new Error("USER_NOT_FOUND"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("should map USER_ALREADY_HAS_STUDENT to 409", async () => {
      const req = {
        body: {
          userId: "1",
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "3",
        },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.createStudent.mockRejectedValue(
        new Error("USER_ALREADY_HAS_STUDENT"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: {
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "3",
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid student id" });
    });

    it("should update student", async () => {
      const req = {
        params: { id: "1" },
        body: {
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "3",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const student = { id: 1 };
      studentServiceMock.updateStudent.mockResolvedValue(student);

      await controller.update(req, res);

      expect(studentServiceMock.updateStudent).toHaveBeenCalledWith(
        1,
        "2025001",
        2,
        3,
      );
      expect(res.json).toHaveBeenCalledWith(student);
    });

    it("should map STUDENT_CANNOT_CHANGE_COURSE_WITH_ENROLLMENTS to 400", async () => {
      const req = {
        params: { id: "1" },
        body: {
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "3",
        },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.updateStudent.mockRejectedValue(
        new Error("STUDENT_CANNOT_CHANGE_COURSE_WITH_ENROLLMENTS"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid student id" });
    });

    it("should delete student and return 204", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.deleteStudent.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(studentServiceMock.deleteStudent).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it("should map STUDENT_HAS_DEPENDENCIES to 409", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.deleteStudent.mockRejectedValue(
        new Error("STUDENT_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
    });
  });

  describe("createWithUser", () => {
    it("should create user + student and return 201", async () => {
      const req = {
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          password: "123456",
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "1",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const result = {
        user: { id: 1 },
        student: { id: 1 },
      };

      studentServiceMock.createUserAndStudent.mockResolvedValue(result);

      await controller.createWithUser(req, res);

      expect(studentServiceMock.createUserAndStudent).toHaveBeenCalledWith(
        "Rebert",
        "rebert@email.com",
        "123456",
        "2025001",
        2,
        1,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(result);
    });

    it("should map EMAIL_ALREADY_IN_USE to 409", async () => {
      const req = {
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          password: "123456",
          registrationNumber: "2025001",
          courseId: "2",
          currentSemester: "1",
        },
      } as unknown as Request;
      const res = createMockResponse();

      studentServiceMock.createUserAndStudent.mockRejectedValue(
        new Error("EMAIL_ALREADY_IN_USE"),
      );

      await controller.createWithUser(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Email is already in use",
      });
    });
  });
});
