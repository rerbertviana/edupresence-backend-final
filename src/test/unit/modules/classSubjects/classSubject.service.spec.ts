import prisma from "../../../../prisma/client";
import { ClassSubjectService } from "../../../../modules/classSubjects/classSubject.service";

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    course: {
      findUnique: jest.fn(),
    },
    class: {
      findUnique: jest.fn(),
    },
    subject: {
      findUnique: jest.fn(),
    },
    teacher: {
      findUnique: jest.fn(),
    },
  },
}));

describe("ClassSubjectService", () => {
  const classSubjectRepositoryMock = {
    findAll: jest.fn(),
    findByCourseId: jest.fn(),
    findById: jest.fn(),
    findByTeacher: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let service: ClassSubjectService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ClassSubjectService(classSubjectRepositoryMock as any);
  });

  describe("getAllClassSubjects", () => {
    it("should return all class-subjects", async () => {
      const classSubjects = [{ id: 1 }, { id: 2 }];

      classSubjectRepositoryMock.findAll.mockResolvedValue(classSubjects);

      const result = await service.getAllClassSubjects();

      expect(classSubjectRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual(classSubjects);
    });
  });

  describe("getClassSubjectsByCourseId", () => {
    it("should throw INVALID_COURSE_ID when courseId is invalid", async () => {
      await expect(service.getClassSubjectsByCourseId(0)).rejects.toThrow(
        "INVALID_COURSE_ID",
      );
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      (prisma.course.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getClassSubjectsByCourseId(1)).rejects.toThrow(
        "COURSE_NOT_FOUND",
      );
    });

    it("should return class-subjects by course", async () => {
      const classSubjects = [{ id: 1 }];

      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      classSubjectRepositoryMock.findByCourseId.mockResolvedValue(
        classSubjects,
      );

      const result = await service.getClassSubjectsByCourseId(1);

      expect(classSubjectRepositoryMock.findByCourseId).toHaveBeenCalledWith(1);
      expect(result).toEqual(classSubjects);
    });
  });

  describe("getClassSubjectById", () => {
    it("should return class-subject when found", async () => {
      const classSubject = { id: 1 };

      classSubjectRepositoryMock.findById.mockResolvedValue(classSubject);

      const result = await service.getClassSubjectById(1);

      expect(classSubjectRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(classSubject);
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when not found", async () => {
      classSubjectRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getClassSubjectById(1)).rejects.toThrow(
        "CLASS_SUBJECT_NOT_FOUND",
      );
    });
  });

  describe("getClassSubjectsByTeacher", () => {
    it("should throw INVALID_TEACHER_ID when teacherId is invalid", async () => {
      await expect(service.getClassSubjectsByTeacher(0)).rejects.toThrow(
        "INVALID_TEACHER_ID",
      );
    });

    it("should throw TEACHER_NOT_FOUND when teacher does not exist", async () => {
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getClassSubjectsByTeacher(1)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should return class-subjects by teacher", async () => {
      const classSubjects = [{ id: 1 }];

      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 10 });
      classSubjectRepositoryMock.findByTeacher.mockResolvedValue(classSubjects);

      const result = await service.getClassSubjectsByTeacher(10);

      expect(classSubjectRepositoryMock.findByTeacher).toHaveBeenCalledWith(10);
      expect(result).toEqual(classSubjects);
    });
  });

  describe("createClassSubject", () => {
    it("should throw INVALID_CLASS_ID when classId is invalid", async () => {
      await expect(service.createClassSubject(0, 1, 1)).rejects.toThrow(
        "INVALID_CLASS_ID",
      );
    });

    it("should throw INVALID_SUBJECT_ID when subjectId is invalid", async () => {
      await expect(service.createClassSubject(1, 0, 1)).rejects.toThrow(
        "INVALID_SUBJECT_ID",
      );
    });

    it("should throw INVALID_TEACHER_ID when teacherId is invalid", async () => {
      await expect(service.createClassSubject(1, 1, 0)).rejects.toThrow(
        "INVALID_TEACHER_ID",
      );
    });

    it("should throw CLASS_NOT_FOUND when class does not exist", async () => {
      (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createClassSubject(1, 2, 3)).rejects.toThrow(
        "CLASS_NOT_FOUND",
      );
    });

    it("should throw SUBJECT_NOT_FOUND when subject does not exist", async () => {
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createClassSubject(1, 2, 3)).rejects.toThrow(
        "SUBJECT_NOT_FOUND",
      );
    });

    it("should throw TEACHER_NOT_FOUND when teacher does not exist", async () => {
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createClassSubject(1, 2, 3)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should create class-subject successfully", async () => {
      const created = { id: 1 };

      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 3 });
      classSubjectRepositoryMock.create.mockResolvedValue(created);

      const result = await service.createClassSubject(1, 2, 3);

      expect(classSubjectRepositoryMock.create).toHaveBeenCalledWith(1, 2, 3);
      expect(result).toEqual(created);
    });

    it("should throw CLASS_SUBJECT_ALREADY_EXISTS when repository throws P2002", async () => {
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 3 });
      classSubjectRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(service.createClassSubject(1, 2, 3)).rejects.toThrow(
        "CLASS_SUBJECT_ALREADY_EXISTS",
      );
    });
  });

  describe("updateClassSubject", () => {
    it("should throw INVALID_CLASS_ID when classId is invalid", async () => {
      await expect(service.updateClassSubject(1, 0, 1, 1)).rejects.toThrow(
        "INVALID_CLASS_ID",
      );
    });

    it("should throw INVALID_SUBJECT_ID when subjectId is invalid", async () => {
      await expect(service.updateClassSubject(1, 1, 0, 1)).rejects.toThrow(
        "INVALID_SUBJECT_ID",
      );
    });

    it("should throw INVALID_TEACHER_ID when teacherId is invalid", async () => {
      await expect(service.updateClassSubject(1, 1, 1, 0)).rejects.toThrow(
        "INVALID_TEACHER_ID",
      );
    });

    it("should throw CLASS_SUBJECT_NOT_FOUND when relation does not exist", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockRejectedValue(new Error("CLASS_SUBJECT_NOT_FOUND"));

      await expect(service.updateClassSubject(1, 1, 2, 3)).rejects.toThrow(
        "CLASS_SUBJECT_NOT_FOUND",
      );
    });

    it("should throw CLASS_NOT_FOUND when class does not exist", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.updateClassSubject(1, 1, 2, 3)).rejects.toThrow(
        "CLASS_NOT_FOUND",
      );
    });

    it("should throw SUBJECT_NOT_FOUND when subject does not exist", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.updateClassSubject(1, 1, 2, 3)).rejects.toThrow(
        "SUBJECT_NOT_FOUND",
      );
    });

    it("should throw TEACHER_NOT_FOUND when teacher does not exist", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.updateClassSubject(1, 1, 2, 3)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should update class-subject successfully", async () => {
      const updated = { id: 1 };

      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 3 });
      classSubjectRepositoryMock.update.mockResolvedValue(updated);

      const result = await service.updateClassSubject(1, 1, 2, 3);

      expect(classSubjectRepositoryMock.update).toHaveBeenCalledWith(
        1,
        1,
        2,
        3,
      );
      expect(result).toEqual(updated);
    });

    it("should throw CLASS_SUBJECT_ALREADY_EXISTS when repository throws P2002", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      (prisma.class.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      (prisma.subject.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.teacher.findUnique as jest.Mock).mockResolvedValue({ id: 3 });
      classSubjectRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(service.updateClassSubject(1, 1, 2, 3)).rejects.toThrow(
        "CLASS_SUBJECT_ALREADY_EXISTS",
      );
    });
  });

  describe("deleteClassSubject", () => {
    it("should delete class-subject successfully", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      classSubjectRepositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteClassSubject(1);

      expect(classSubjectRepositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should throw CLASS_SUBJECT_HAS_DEPENDENCIES when repository throws P2003", async () => {
      jest
        .spyOn(service, "getClassSubjectById")
        .mockResolvedValue({ id: 1 } as any);
      classSubjectRepositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteClassSubject(1)).rejects.toThrow(
        "CLASS_SUBJECT_HAS_DEPENDENCIES",
      );
    });
  });
});
