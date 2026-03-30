import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { ClassController } from "../../../../modules/classes/class.controller";
import { ClassShift } from "@prisma/client";

describe("ClassController", () => {
  const classServiceMock = {
    getAllClasses: jest.fn(),
    getClassById: jest.fn(),
    createClass: jest.fn(),
    updateClass: jest.fn(),
    deleteClass: jest.fn(),
  };

  let controller: ClassController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ClassController(classServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all classes", async () => {
      const classes = [{ id: 1 }, { id: 2 }];
      const req = {} as Request;
      const res = createMockResponse();

      classServiceMock.getAllClasses.mockResolvedValue(classes);

      await controller.getAll(req, res);

      expect(classServiceMock.getAllClasses).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(classes);
    });

    it("should return 500 on unexpected error", async () => {
      const req = {} as Request;
      const res = createMockResponse();

      classServiceMock.getAllClasses.mockRejectedValue(new Error("UNKNOWN"));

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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid class id" });
    });

    it("should return 404 when class is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.getClassById.mockRejectedValue(
        new Error("CLASS_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Class not found" });
    });

    it("should return class when found", async () => {
      const classEntity = { id: 1 };
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.getClassById.mockResolvedValue(classEntity);

      await controller.getById(req, res);

      expect(classServiceMock.getClassById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(classEntity);
    });
  });

  describe("create", () => {
    it("should return 400 when courseId is invalid", async () => {
      const req = {
        body: {
          courseId: "abc",
          semester: "2025.1",
          shift: ClassShift.MORNING,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.createClass.mockRejectedValue(
        new Error("INVALID_COURSE_ID"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid course id" });
    });

    it("should return 404 when course is not found", async () => {
      const req = {
        body: {
          courseId: 1,
          semester: "2025.1",
          shift: ClassShift.MORNING,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.createClass.mockRejectedValue(
        new Error("COURSE_NOT_FOUND"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Course not found" });
    });

    it("should return 409 when class already exists", async () => {
      const req = {
        body: {
          courseId: 1,
          semester: "2025.1",
          shift: ClassShift.MORNING,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.createClass.mockRejectedValue(
        new Error("CLASS_ALREADY_EXISTS"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Class already exists for this course, semester and shift",
      });
    });

    it("should return 201 when class is created", async () => {
      const classEntity = { id: 1 };

      const req = {
        body: {
          courseId: "10",
          semester: "2025.1",
          shift: ClassShift.MORNING,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.createClass.mockResolvedValue(classEntity);

      await controller.create(req, res);

      expect(classServiceMock.createClass).toHaveBeenCalledWith(
        10,
        "2025.1",
        ClassShift.MORNING,
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(classEntity);
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: {
          courseId: 1,
          semester: "2025.1",
          shift: ClassShift.MORNING,
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid class id" });
    });

    it("should return 404 when class is not found", async () => {
      const req = {
        params: { id: "1" },
        body: {
          courseId: 1,
          semester: "2025.1",
          shift: ClassShift.MORNING,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.updateClass.mockRejectedValue(
        new Error("CLASS_NOT_FOUND"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Class not found" });
    });

    it("should return 409 when class already exists", async () => {
      const req = {
        params: { id: "1" },
        body: {
          courseId: 1,
          semester: "2025.2",
          shift: ClassShift.AFTERNOON,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.updateClass.mockRejectedValue(
        new Error("CLASS_ALREADY_EXISTS"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Class already exists for this course, semester and shift",
      });
    });

    it("should return updated class", async () => {
      const classEntity = { id: 1 };

      const req = {
        params: { id: "1" },
        body: {
          courseId: "10",
          semester: "2025.2",
          shift: ClassShift.AFTERNOON,
        },
      } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.updateClass.mockResolvedValue(classEntity);

      await controller.update(req, res);

      expect(classServiceMock.updateClass).toHaveBeenCalledWith(
        1,
        10,
        "2025.2",
        ClassShift.AFTERNOON,
      );
      expect(res.json).toHaveBeenCalledWith(classEntity);
    });
  });

  describe("delete", () => {
    it("should return 400 when id is invalid", async () => {
      const req = { params: { id: "abc" } } as unknown as Request;
      const res = createMockResponse();

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid class id" });
    });

    it("should return 404 when class is not found", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.deleteClass.mockRejectedValue(
        new Error("CLASS_NOT_FOUND"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Class not found" });
    });

    it("should return 409 when class has dependencies", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.deleteClass.mockRejectedValue(
        new Error("CLASS_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete class because there are enrollments, lessons or relations linked to it.",
      });
    });

    it("should return 204 when delete succeeds", async () => {
      const req = { params: { id: "1" } } as unknown as Request;
      const res = createMockResponse();

      classServiceMock.deleteClass.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(classServiceMock.deleteClass).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });
  });
});
