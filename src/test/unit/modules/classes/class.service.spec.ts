import { ClassShift } from "@prisma/client";
import prisma from "../../../../prisma/client";
import { ClassService } from "../../../../modules/classes/class.service";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    course: {
      findUnique: jest.fn(),
    },
  },
}));

describe("ClassService", () => {
  const classRepositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let service: ClassService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ClassService(classRepositoryMock as any);
  });

  describe("getAllClasses", () => {
    it("should return all classes", async () => {
      const classes = [{ id: 1 }, { id: 2 }];

      classRepositoryMock.findAll.mockResolvedValue(classes);

      const result = await service.getAllClasses();

      expect(classRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(classes);
    });
  });

  describe("getClassById", () => {
    it("should return class when found", async () => {
      const classEntity = { id: 1 };

      classRepositoryMock.findById.mockResolvedValue(classEntity);

      const result = await service.getClassById(1);

      expect(classRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(classEntity);
    });

    it("should throw CLASS_NOT_FOUND when class does not exist", async () => {
      classRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getClassById(1)).rejects.toThrow("CLASS_NOT_FOUND");
    });
  });

  describe("createClass", () => {
    it("should throw INVALID_COURSE_ID when courseId is invalid", async () => {
      await expect(
        service.createClass(0, "2025.1", ClassShift.MORNING),
      ).rejects.toThrow("INVALID_COURSE_ID");
    });

    it("should throw INVALID_SEMESTER when semester is empty", async () => {
      await expect(
        service.createClass(1, "", ClassShift.MORNING),
      ).rejects.toThrow("INVALID_SEMESTER");
    });

    it("should throw INVALID_SHIFT when shift is invalid", async () => {
      await expect(service.createClass(1, "2025.1", "INVALID")).rejects.toThrow(
        "INVALID_SHIFT",
      );
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      (prisma.course.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createClass(1, "2025.1", ClassShift.MORNING),
      ).rejects.toThrow("COURSE_NOT_FOUND");
    });

    it("should create class successfully with trimmed semester", async () => {
      const createdClass = { id: 1 };

      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 10 });
      classRepositoryMock.create.mockResolvedValue(createdClass);

      const result = await service.createClass(
        10,
        " 2025.1 ",
        ClassShift.MORNING,
      );

      expect(classRepositoryMock.create).toHaveBeenCalledWith(
        10,
        "2025.1",
        ClassShift.MORNING,
      );
      expect(result).toEqual(createdClass);
    });

    it("should throw CLASS_ALREADY_EXISTS when repository throws P2002", async () => {
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 10 });
      classRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(
        service.createClass(10, "2025.1", ClassShift.MORNING),
      ).rejects.toThrow("CLASS_ALREADY_EXISTS");
    });
  });

  describe("updateClass", () => {
    it("should throw INVALID_COURSE_ID when courseId is invalid", async () => {
      await expect(
        service.updateClass(1, 0, "2025.1", ClassShift.MORNING),
      ).rejects.toThrow("INVALID_COURSE_ID");
    });

    it("should throw INVALID_SEMESTER when semester is empty", async () => {
      await expect(
        service.updateClass(1, 1, "", ClassShift.MORNING),
      ).rejects.toThrow("INVALID_SEMESTER");
    });

    it("should throw INVALID_SHIFT when shift is invalid", async () => {
      await expect(
        service.updateClass(1, 1, "2025.1", "INVALID"),
      ).rejects.toThrow("INVALID_SHIFT");
    });

    it("should throw CLASS_NOT_FOUND when class does not exist", async () => {
      jest
        .spyOn(service, "getClassById")
        .mockRejectedValue(new Error("CLASS_NOT_FOUND"));

      await expect(
        service.updateClass(1, 1, "2025.1", ClassShift.MORNING),
      ).rejects.toThrow("CLASS_NOT_FOUND");
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      jest.spyOn(service, "getClassById").mockResolvedValue({ id: 1 } as any);
      (prisma.course.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.updateClass(1, 10, "2025.1", ClassShift.MORNING),
      ).rejects.toThrow("COURSE_NOT_FOUND");
    });

    it("should update class successfully with trimmed semester", async () => {
      const updatedClass = { id: 1 };

      jest.spyOn(service, "getClassById").mockResolvedValue({ id: 1 } as any);
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 10 });
      classRepositoryMock.update.mockResolvedValue(updatedClass);

      const result = await service.updateClass(
        1,
        10,
        " 2025.2 ",
        ClassShift.AFTERNOON,
      );

      expect(classRepositoryMock.update).toHaveBeenCalledWith(
        1,
        10,
        "2025.2",
        ClassShift.AFTERNOON,
      );
      expect(result).toEqual(updatedClass);
    });

    it("should throw CLASS_ALREADY_EXISTS when repository throws P2002", async () => {
      jest.spyOn(service, "getClassById").mockResolvedValue({ id: 1 } as any);
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 10 });
      classRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(
        service.updateClass(1, 10, "2025.2", ClassShift.AFTERNOON),
      ).rejects.toThrow("CLASS_ALREADY_EXISTS");
    });
  });

  describe("deleteClass", () => {
    it("should delete class successfully", async () => {
      jest.spyOn(service, "getClassById").mockResolvedValue({ id: 1 } as any);
      classRepositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteClass(1);

      expect(classRepositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should throw CLASS_HAS_DEPENDENCIES when repository throws P2003", async () => {
      jest.spyOn(service, "getClassById").mockResolvedValue({ id: 1 } as any);
      classRepositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteClass(1)).rejects.toThrow(
        "CLASS_HAS_DEPENDENCIES",
      );
    });
  });
});
