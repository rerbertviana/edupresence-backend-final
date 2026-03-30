import { CourseService } from "../../../../modules/courses/course.service";

describe("CourseService", () => {
  const courseRepositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let service: CourseService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CourseService(courseRepositoryMock as any);
  });

  describe("getAllCourses", () => {
    it("should return all courses", async () => {
      const courses = [{ id: 1 }, { id: 2 }];

      courseRepositoryMock.findAll.mockResolvedValue(courses);

      const result = await service.getAllCourses();

      expect(courseRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(courses);
    });
  });

  describe("getCourseById", () => {
    it("should return course when found", async () => {
      const course = { id: 1, name: "SI" };

      courseRepositoryMock.findById.mockResolvedValue(course);

      const result = await service.getCourseById(1);

      expect(courseRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(course);
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      courseRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getCourseById(1)).rejects.toThrow(
        "COURSE_NOT_FOUND",
      );
    });
  });

  describe("createCourse", () => {
    it("should throw INVALID_NAME when name is empty", async () => {
      await expect(service.createCourse("")).rejects.toThrow("INVALID_NAME");
    });

    it("should create course successfully with trimmed name", async () => {
      const course = { id: 1, name: "Sistemas de Informação" };

      courseRepositoryMock.create.mockResolvedValue(course);

      const result = await service.createCourse("  Sistemas de Informação  ");

      expect(courseRepositoryMock.create).toHaveBeenCalledWith(
        "Sistemas de Informação",
      );
      expect(result).toEqual(course);
    });

    it("should throw COURSE_NAME_ALREADY_EXISTS when repository throws P2002", async () => {
      courseRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(service.createCourse("ADS")).rejects.toThrow(
        "COURSE_NAME_ALREADY_EXISTS",
      );
    });
  });

  describe("updateCourse", () => {
    it("should throw INVALID_NAME when name is empty", async () => {
      await expect(service.updateCourse(1, "")).rejects.toThrow("INVALID_NAME");
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      jest
        .spyOn(service, "getCourseById")
        .mockRejectedValue(new Error("COURSE_NOT_FOUND"));

      await expect(service.updateCourse(1, "ADS")).rejects.toThrow(
        "COURSE_NOT_FOUND",
      );
    });

    it("should update course successfully with trimmed name", async () => {
      const updatedCourse = { id: 1, name: "ADS" };

      jest.spyOn(service, "getCourseById").mockResolvedValue({ id: 1 } as any);
      courseRepositoryMock.update.mockResolvedValue(updatedCourse);

      const result = await service.updateCourse(1, "  ADS  ");

      expect(courseRepositoryMock.update).toHaveBeenCalledWith(1, "ADS");
      expect(result).toEqual(updatedCourse);
    });

    it("should throw COURSE_NAME_ALREADY_EXISTS when repository throws P2002", async () => {
      jest.spyOn(service, "getCourseById").mockResolvedValue({ id: 1 } as any);
      courseRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(service.updateCourse(1, "ADS")).rejects.toThrow(
        "COURSE_NAME_ALREADY_EXISTS",
      );
    });
  });

  describe("deleteCourse", () => {
    it("should delete course successfully", async () => {
      jest.spyOn(service, "getCourseById").mockResolvedValue({ id: 1 } as any);
      courseRepositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteCourse(1);

      expect(courseRepositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should throw COURSE_HAS_DEPENDENCIES when repository throws P2003", async () => {
      jest.spyOn(service, "getCourseById").mockResolvedValue({ id: 1 } as any);
      courseRepositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteCourse(1)).rejects.toThrow(
        "COURSE_HAS_DEPENDENCIES",
      );
    });
  });
});
