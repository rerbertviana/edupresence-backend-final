import bcrypt from "bcryptjs";
import prisma from "../../../../prisma/client";
import { UserRole } from "@prisma/client";
import { StudentService } from "../../../../modules/students/student.service";

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    course: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    studentEnrollment: {
      findFirst: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

describe("StudentService", () => {
  const studentRepositoryMock = {
    findAll: jest.fn(),
    findByCourseId: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  let service: StudentService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new StudentService(studentRepositoryMock as any);
  });

  describe("getAllStudents", () => {
    it("should return all students", async () => {
      studentRepositoryMock.findAll.mockResolvedValue([{ id: 1 }]);

      const result = await service.getAllStudents();

      expect(studentRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe("getStudentsByCourseId", () => {
    it("should throw INVALID_COURSE_ID when courseId is invalid", async () => {
      await expect(service.getStudentsByCourseId(0)).rejects.toThrow(
        "INVALID_COURSE_ID",
      );
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      (prisma.course.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.getStudentsByCourseId(1)).rejects.toThrow(
        "COURSE_NOT_FOUND",
      );
    });

    it("should return students by course", async () => {
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentRepositoryMock.findByCourseId.mockResolvedValue([{ id: 1 }]);

      const result = await service.getStudentsByCourseId(1);

      expect(studentRepositoryMock.findByCourseId).toHaveBeenCalledWith(1);
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe("getStudentById", () => {
    it("should throw STUDENT_NOT_FOUND when student does not exist", async () => {
      studentRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getStudentById(1)).rejects.toThrow(
        "STUDENT_NOT_FOUND",
      );
    });

    it("should return student", async () => {
      studentRepositoryMock.findById.mockResolvedValue({ id: 1 });

      const result = await service.getStudentById(1);

      expect(studentRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ id: 1 });
    });
  });

  describe("createStudent", () => {
    it("should throw INVALID_USER_ID when userId is invalid", async () => {
      await expect(service.createStudent(0, "2025001", 1, 1)).rejects.toThrow(
        "INVALID_USER_ID",
      );
    });

    it("should throw USER_NOT_FOUND when user does not exist", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createStudent(1, "2025001", 1, 1)).rejects.toThrow(
        "USER_NOT_FOUND",
      );
    });

    it("should throw USER_ROLE_MUST_BE_STUDENT when user role is invalid", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.ADMIN,
        student: null,
      });

      await expect(service.createStudent(1, "2025001", 1, 1)).rejects.toThrow(
        "USER_ROLE_MUST_BE_STUDENT",
      );
    });

    it("should throw USER_ALREADY_HAS_STUDENT when user already has student", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.STUDENT,
        student: { id: 1 },
      });

      await expect(service.createStudent(1, "2025001", 1, 1)).rejects.toThrow(
        "USER_ALREADY_HAS_STUDENT",
      );
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.STUDENT,
        student: null,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.createStudent(1, "2025001", 1, 1)).rejects.toThrow(
        "COURSE_NOT_FOUND",
      );
    });

    it("should create student", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.STUDENT,
        student: null,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentRepositoryMock.create.mockResolvedValue({
        id: 1,
        registrationNumber: "2025001",
      });

      const result = await service.createStudent(1, "2025001", 1, 1);

      expect(studentRepositoryMock.create).toHaveBeenCalledWith(
        1,
        "2025001",
        1,
        1,
      );
      expect(result).toEqual({
        id: 1,
        registrationNumber: "2025001",
      });
    });

    it("should map P2002 to STUDENT_REGISTRATION_ALREADY_EXISTS", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.STUDENT,
        student: null,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(service.createStudent(1, "2025001", 1, 1)).rejects.toThrow(
        "STUDENT_REGISTRATION_ALREADY_EXISTS",
      );
    });
  });

  describe("updateStudent", () => {
    it("should throw INVALID_REGISTRATION_NUMBER when registrationNumber is invalid", async () => {
      await expect(service.updateStudent(1, "", 1, 1)).rejects.toThrow(
        "INVALID_REGISTRATION_NUMBER",
      );
    });

    it("should throw COURSE_NOT_FOUND when course does not exist", async () => {
      studentRepositoryMock.findById.mockResolvedValue({
        id: 1,
        courseId: 1,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.updateStudent(1, "2025001", 2, 1)).rejects.toThrow(
        "COURSE_NOT_FOUND",
      );
    });

    it("should throw STUDENT_CANNOT_CHANGE_COURSE_WITH_ENROLLMENTS when student has enrollments", async () => {
      studentRepositoryMock.findById.mockResolvedValue({
        id: 1,
        courseId: 1,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 2 });
      (prisma.studentEnrollment.findFirst as jest.Mock).mockResolvedValue({
        id: 99,
      });

      await expect(service.updateStudent(1, "2025001", 2, 1)).rejects.toThrow(
        "STUDENT_CANNOT_CHANGE_COURSE_WITH_ENROLLMENTS",
      );
    });

    it("should update student", async () => {
      studentRepositoryMock.findById.mockResolvedValue({
        id: 1,
        courseId: 1,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentRepositoryMock.update.mockResolvedValue({
        id: 1,
        registrationNumber: "2025001",
      });

      const result = await service.updateStudent(1, "2025001", 1, 2);

      expect(studentRepositoryMock.update).toHaveBeenCalledWith(
        1,
        "2025001",
        1,
        2,
      );
      expect(result).toEqual({
        id: 1,
        registrationNumber: "2025001",
      });
    });

    it("should map P2002 to STUDENT_REGISTRATION_ALREADY_EXISTS", async () => {
      studentRepositoryMock.findById.mockResolvedValue({
        id: 1,
        courseId: 1,
      });
      (prisma.course.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
      studentRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(service.updateStudent(1, "2025001", 1, 2)).rejects.toThrow(
        "STUDENT_REGISTRATION_ALREADY_EXISTS",
      );
    });
  });

  describe("deleteStudent", () => {
    it("should delete student and linked user in transaction", async () => {
      studentRepositoryMock.findById.mockResolvedValue({ id: 1 });

      (prisma.$transaction as jest.Mock).mockImplementation(async (cb) => {
        const tx = {
          student: {
            delete: jest.fn(),
          },
          user: {
            delete: jest.fn(),
          },
        };

        await cb(tx);

        expect(tx.student.delete).toHaveBeenCalledWith({ where: { id: 1 } });
        expect(tx.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      });

      await service.deleteStudent(1);

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it("should map P2003 to STUDENT_HAS_DEPENDENCIES", async () => {
      studentRepositoryMock.findById.mockResolvedValue({ id: 1 });
      (prisma.$transaction as jest.Mock).mockRejectedValue({ code: "P2003" });

      await expect(service.deleteStudent(1)).rejects.toThrow(
        "STUDENT_HAS_DEPENDENCIES",
      );
    });
  });

  describe("createUserAndStudent", () => {
    it("should throw INVALID_FULL_NAME when fullName is invalid", async () => {
      await expect(
        service.createUserAndStudent("", "a@a.com", "123", "2025001", 1, 1),
      ).rejects.toThrow("INVALID_FULL_NAME");
    });

    it("should create user and student in transaction", async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");

      (prisma.$transaction as jest.Mock).mockImplementation(async (cb) => {
        const tx = {
          user: {
            findUnique: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({
              id: 10,
              fullName: "Rebert",
              email: "rebert@email.com",
              role: UserRole.STUDENT,
            }),
          },
          course: {
            findUnique: jest.fn().mockResolvedValue({ id: 2 }),
          },
          student: {
            create: jest.fn().mockResolvedValue({
              id: 10,
              registrationNumber: "2025001",
              courseId: 2,
              currentSemester: 1,
            }),
          },
        };

        const result = await cb(tx);

        expect(tx.user.findUnique).toHaveBeenCalledWith({
          where: { email: "rebert@email.com" },
        });
        expect(tx.course.findUnique).toHaveBeenCalledWith({
          where: { id: 2 },
          select: { id: true },
        });
        expect(tx.user.create).toHaveBeenCalled();
        expect(tx.student.create).toHaveBeenCalled();

        return result;
      });

      const result = await service.createUserAndStudent(
        "Rebert",
        "rebert@email.com",
        "123456",
        "2025001",
        2,
        1,
      );

      expect(result).toEqual({
        user: {
          id: 10,
          fullName: "Rebert",
          email: "rebert@email.com",
          role: UserRole.STUDENT,
        },
        student: {
          id: 10,
          registrationNumber: "2025001",
          courseId: 2,
          currentSemester: 1,
        },
      });
    });

    it("should throw EMAIL_ALREADY_IN_USE when email already exists", async () => {
      (prisma.$transaction as jest.Mock).mockImplementation(async (cb) => {
        const tx = {
          user: {
            findUnique: jest.fn().mockResolvedValue({ id: 1 }),
          },
          course: {
            findUnique: jest.fn(),
          },
          student: {
            create: jest.fn(),
          },
        };

        return cb(tx);
      });

      await expect(
        service.createUserAndStudent(
          "Rebert",
          "rebert@email.com",
          "123456",
          "2025001",
          2,
          1,
        ),
      ).rejects.toThrow("EMAIL_ALREADY_IN_USE");
    });

    it("should map P2002 to STUDENT_REGISTRATION_ALREADY_EXISTS", async () => {
      (prisma.$transaction as jest.Mock).mockRejectedValue({ code: "P2002" });

      await expect(
        service.createUserAndStudent(
          "Rebert",
          "rebert@email.com",
          "123456",
          "2025001",
          2,
          1,
        ),
      ).rejects.toThrow("STUDENT_REGISTRATION_ALREADY_EXISTS");
    });
  });
});
