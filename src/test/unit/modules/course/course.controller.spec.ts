import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { CourseController } from "../../../../modules/courses/course.controller";

describe("CourseController", () => {
  const courseServiceMock = {
    getAllCourses: jest.fn(),
    getCourseById: jest.fn(),
    createCourse: jest.fn(),
    updateCourse: jest.fn(),
    deleteCourse: jest.fn(),
  };

  let controller: CourseController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new CourseController(courseServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all courses", async () => {
      const courses = [{ id: 1 }, { id: 2 }];
      const req = {} as Request;
      const res = createMockResponse();

      courseServiceMock.getAllCourses.mockResolvedValue(courses);

      await controller.getAll(req, res);

      expect(courseServiceMock.getAllCourses).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(courses);
    });

    it("should return 500 on unexpected error", async () => {
      const req = {} as Request;
      const res = createMockResponse();

      courseServiceMock.getAllCourses.mockRejectedValue(new Error("UNKNOWN"));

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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid course id" });
    });

    it("should return 404 when course is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.getCourseById.mockRejectedValue(
        new Error("COURSE_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Course not found" });
    });

    it("should return course when found", async () => {
      const course = { id: 1, name: "ADS" };
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.getCourseById.mockResolvedValue(course);

      await controller.getById(req, res);

      expect(courseServiceMock.getCourseById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(course);
    });
  });

  describe("create", () => {
    it("should return 400 when name is invalid", async () => {
      const req = {
        body: { name: "" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.createCourse.mockRejectedValue(
        new Error("INVALID_NAME"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid course name",
      });
    });

    it("should return 409 when course name already exists", async () => {
      const req = {
        body: { name: "ADS" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.createCourse.mockRejectedValue(
        new Error("COURSE_NAME_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Course name already exists",
      });
    });

    it("should return 201 when course is created", async () => {
      const course = { id: 1, name: "ADS" };
      const req = {
        body: { name: "ADS" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.createCourse.mockResolvedValue(course);

      await controller.create(req, res);

      expect(courseServiceMock.createCourse).toHaveBeenCalledWith("ADS");
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(course);
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: { name: "ADS" },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid course id" });
    });

    it("should return 400 when name is invalid", async () => {
      const req = {
        params: { id: "1" },
        body: { name: "" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.updateCourse.mockRejectedValue(
        new Error("INVALID_NAME"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid course name",
      });
    });

    it("should return 404 when course is not found", async () => {
      const req = {
        params: { id: "1" },
        body: { name: "ADS" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.updateCourse.mockRejectedValue(
        new Error("COURSE_NOT_FOUND"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Course not found" });
    });

    it("should return 409 when course name already exists", async () => {
      const req = {
        params: { id: "1" },
        body: { name: "ADS" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.updateCourse.mockRejectedValue(
        new Error("COURSE_NAME_ALREADY_EXISTS"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Course name already exists",
      });
    });

    it("should return updated course", async () => {
      const course = { id: 1, name: "ADS" };
      const req = {
        params: { id: "1" },
        body: { name: "ADS" },
      } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.updateCourse.mockResolvedValue(course);

      await controller.update(req, res);

      expect(courseServiceMock.updateCourse).toHaveBeenCalledWith(1, "ADS");
      expect(res.json).toHaveBeenCalledWith(course);
    });
  });

  describe("delete", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid course id" });
    });

    it("should return 404 when course is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.deleteCourse.mockRejectedValue(
        new Error("COURSE_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Course not found" });
    });

    it("should return 409 when course has dependencies", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.deleteCourse.mockRejectedValue(
        new Error("COURSE_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete course because there are classes or students linked to it.",
      });
    });

    it("should return 204 when delete succeeds", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      courseServiceMock.deleteCourse.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(courseServiceMock.deleteCourse).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });
  });
});
