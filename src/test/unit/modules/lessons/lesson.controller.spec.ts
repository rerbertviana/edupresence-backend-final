import type { Request } from "express";
import prisma from "../../../../prisma/client";
import { createMockResponse } from "../../../mocks/http.mock";
import { LessonController } from "../../../../modules/lessons/lesson.controller";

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

describe("LessonController", () => {
  const lessonServiceMock = {
    getAllLessons: jest.fn(),
    getOpenLessonsForStudent: jest.fn(),
    getLessonsByTeacher: jest.fn(),
    getLessonsByClassSubjectId: jest.fn(),
    getUpcomingLessonsByClassSubjectId: jest.fn(),
    getStudentsByLessonId: jest.fn(),
    getLessonById: jest.fn(),
    createLesson: jest.fn(),
    updateLesson: jest.fn(),
    deleteLesson: jest.fn(),
  };

  let controller: LessonController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new LessonController(lessonServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all lessons", async () => {
      const lessons = [{ id: 1 }];
      const req = {} as Request;
      const res = createMockResponse();

      lessonServiceMock.getAllLessons.mockResolvedValue(lessons);

      await controller.getAll(req, res);

      expect(res.json).toHaveBeenCalledWith(lessons);
    });
  });

  describe("getOpen", () => {
    it("should return 401 when user is missing", async () => {
      const req = {} as unknown as Request;
      const res = createMockResponse();

      await controller.getOpen(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should return 403 when user is not STUDENT", async () => {
      const req = {
        user: { userId: 1, role: "TEACHER" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getOpen(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should return open lessons for logged student", async () => {
      const lessons = [{ id: 1 }];

      (prisma.student.findFirst as jest.Mock).mockResolvedValue({ id: 7 });

      const req = {
        user: { userId: 1, role: "STUDENT" },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.getOpenLessonsForStudent.mockResolvedValue(lessons);

      await controller.getOpen(req, res);

      expect(lessonServiceMock.getOpenLessonsForStudent).toHaveBeenCalledWith(
        7,
      );
      expect(res.json).toHaveBeenCalledWith(lessons);
    });
  });

  describe("getByTeacher", () => {
    it("should return 403 when user is not TEACHER", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getByTeacher(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should return lessons for teacher", async () => {
      const lessons = [{ id: 1 }];

      (prisma.teacher.findFirst as jest.Mock).mockResolvedValue({ id: 9 });

      const req = {
        user: { userId: 1, role: "TEACHER" },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.getLessonsByTeacher.mockResolvedValue(lessons);

      await controller.getByTeacher(req, res);

      expect(lessonServiceMock.getLessonsByTeacher).toHaveBeenCalledWith(9);
      expect(res.json).toHaveBeenCalledWith(lessons);
    });
  });

  describe("getByClassSubjectId", () => {
    it("should return 400 when classSubjectId is invalid", async () => {
      const req = {
        params: { classSubjectId: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getByClassSubjectId(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should return lessons by classSubject", async () => {
      const lessons = [{ id: 1 }];
      const req = {
        params: { classSubjectId: "2" },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.getLessonsByClassSubjectId.mockResolvedValue(lessons);

      await controller.getByClassSubjectId(req, res);

      expect(lessonServiceMock.getLessonsByClassSubjectId).toHaveBeenCalledWith(
        2,
      );
      expect(res.json).toHaveBeenCalledWith(lessons);
    });
  });

  describe("getStudentsByLesson", () => {
    it("should return 401 when user is missing", async () => {
      const req = {
        params: { lessonId: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getStudentsByLesson(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should return 403 when role is not TEACHER or ADMIN", async () => {
      const req = {
        user: { userId: 1, role: "STUDENT" },
        params: { lessonId: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getStudentsByLesson(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should return 400 when lessonId is invalid", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { lessonId: "abc" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.getStudentsByLesson(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should return students for ADMIN without teacherId", async () => {
      const students = [{ id: 1 }];

      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { lessonId: "2" },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.getStudentsByLessonId.mockResolvedValue(students);

      await controller.getStudentsByLesson(req, res);

      expect(lessonServiceMock.getStudentsByLessonId).toHaveBeenCalledWith(
        2,
        null,
      );
      expect(res.json).toHaveBeenCalledWith(students);
    });

    it("should return students for TEACHER with teacherId", async () => {
      const students = [{ id: 1 }];

      (prisma.teacher.findFirst as jest.Mock).mockResolvedValue({ id: 7 });

      const req = {
        user: { userId: 1, role: "TEACHER" },
        params: { lessonId: "2" },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.getStudentsByLessonId.mockResolvedValue(students);

      await controller.getStudentsByLesson(req, res);

      expect(lessonServiceMock.getStudentsByLessonId).toHaveBeenCalledWith(
        2,
        7,
      );
      expect(res.json).toHaveBeenCalledWith(students);
    });
  });

  describe("getById", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should return lesson when found", async () => {
      const lesson = { id: 1 };
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.getLessonById.mockResolvedValue(lesson);

      await controller.getById(req, res);

      expect(res.json).toHaveBeenCalledWith(lesson);
    });
  });

  describe("create", () => {
    it("should return 401 when user is missing", async () => {
      const req = { body: {} } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should return 403 when role is invalid", async () => {
      const req = {
        user: { userId: 1, role: "STUDENT" },
        body: {},
      } as unknown as Request;
      const res = createMockResponse();

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should return 201 when lesson is created", async () => {
      const lesson = { id: 1 };

      const req = {
        user: { userId: 1, role: "TEACHER" },
        body: {
          classSubjectId: "1",
          date: "2026-03-07",
          startTime: "08:00",
          endTime: "09:00",
          status: "OPEN",
        },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.createLesson.mockResolvedValue(lesson);

      await controller.create(req, res);

      expect(lessonServiceMock.createLesson).toHaveBeenCalledWith({
        classSubjectId: 1,
        date: "2026-03-07",
        startTime: "08:00",
        endTime: "09:00",
        status: "OPEN",
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(lesson);
    });
  });

  describe("update", () => {
    it("should return 401 when user is missing", async () => {
      const req = {
        params: { id: "1" },
        body: {},
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should return 400 when lesson id is invalid", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { id: "abc" },
        body: {},
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it("should return updated lesson", async () => {
      const lesson = { id: 1, status: "CLOSED" };

      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { id: "1" },
        body: {
          status: "CLOSED",
        },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.updateLesson.mockResolvedValue(lesson);

      await controller.update(req, res);

      expect(lessonServiceMock.updateLesson).toHaveBeenCalledWith(1, {
        classSubjectId: undefined,
        date: undefined,
        startTime: undefined,
        endTime: undefined,
        status: "CLOSED",
      });
      expect(res.json).toHaveBeenCalledWith(lesson);
    });
  });

  describe("delete", () => {
    it("should return 401 when user is missing", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
    });

    it("should return 403 when role is invalid", async () => {
      const req = {
        user: { userId: 1, role: "STUDENT" },
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it("should return 204 when delete succeeds", async () => {
      const req = {
        user: { userId: 1, role: "ADMIN" },
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      lessonServiceMock.deleteLesson.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(lessonServiceMock.deleteLesson).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });
  });
});
