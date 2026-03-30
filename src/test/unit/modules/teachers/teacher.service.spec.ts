import bcrypt from "bcryptjs";
import prisma from "../../../../prisma/client";
import { UserRole } from "@prisma/client";
import { TeacherService } from "../../../../modules/teachers/teacher.service";

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

jest.mock("../../../../prisma/client", () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

describe("TeacherService", () => {
  const teacherRepositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  let service: TeacherService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TeacherService(teacherRepositoryMock as any);
  });

  describe("getAllTeachers", () => {
    it("should return all teachers", async () => {
      teacherRepositoryMock.findAll.mockResolvedValue([{ id: 1 }]);

      const result = await service.getAllTeachers();

      expect(teacherRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe("getTeacherById", () => {
    it("should throw TEACHER_NOT_FOUND when id is invalid", async () => {
      await expect(service.getTeacherById(0)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should throw TEACHER_NOT_FOUND when teacher does not exist", async () => {
      teacherRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getTeacherById(1)).rejects.toThrow(
        "TEACHER_NOT_FOUND",
      );
    });

    it("should return teacher", async () => {
      teacherRepositoryMock.findById.mockResolvedValue({ id: 1 });

      const result = await service.getTeacherById(1);

      expect(teacherRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ id: 1 });
    });
  });

  describe("createTeacher", () => {
    it("should throw INVALID_USER_ID when userId is invalid", async () => {
      await expect(
        service.createTeacher(0, "123", "Computação"),
      ).rejects.toThrow("INVALID_USER_ID");
    });

    it("should throw INVALID_SIAPE_CODE when siapeCode is empty string", async () => {
      await expect(
        service.createTeacher(1, "   ", "Computação"),
      ).rejects.toThrow("INVALID_SIAPE_CODE");
    });

    it("should throw INVALID_TEACHING_AREA when teachingArea is empty string", async () => {
      await expect(service.createTeacher(1, "123", "   ")).rejects.toThrow(
        "INVALID_TEACHING_AREA",
      );
    });

    it("should throw USER_NOT_FOUND when user does not exist", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createTeacher(1, "123", "Computação"),
      ).rejects.toThrow("USER_NOT_FOUND");
    });

    it("should throw USER_NOT_TEACHER when user role is invalid", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.ADMIN,
      });

      await expect(
        service.createTeacher(1, "123", "Computação"),
      ).rejects.toThrow("USER_NOT_TEACHER");
    });

    it("should throw TEACHER_ALREADY_EXISTS when teacher already exists", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.TEACHER,
      });
      teacherRepositoryMock.findById.mockResolvedValue({ id: 1 });

      await expect(
        service.createTeacher(1, "123", "Computação"),
      ).rejects.toThrow("TEACHER_ALREADY_EXISTS");
    });

    it("should create teacher", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.TEACHER,
      });
      teacherRepositoryMock.findById.mockResolvedValue(null);
      teacherRepositoryMock.create.mockResolvedValue({
        id: 1,
        siapeCode: "123",
        teachingArea: "Computação",
      });

      const result = await service.createTeacher(1, " 123 ", " Computação ");

      expect(teacherRepositoryMock.create).toHaveBeenCalledWith(
        1,
        "123",
        "Computação",
      );
      expect(result).toEqual({
        id: 1,
        siapeCode: "123",
        teachingArea: "Computação",
      });
    });

    it("should map P2002 to TEACHER_SIAPE_ALREADY_EXISTS", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        role: UserRole.TEACHER,
      });
      teacherRepositoryMock.findById.mockResolvedValue(null);
      teacherRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(
        service.createTeacher(1, "123", "Computação"),
      ).rejects.toThrow("TEACHER_SIAPE_ALREADY_EXISTS");
    });
  });

  describe("updateTeacher", () => {
    it("should throw TEACHER_NOT_FOUND when id is invalid", async () => {
      await expect(
        service.updateTeacher(0, "123", "Computação"),
      ).rejects.toThrow("TEACHER_NOT_FOUND");
    });

    it("should throw INVALID_SIAPE_CODE when siapeCode is empty", async () => {
      await expect(
        service.updateTeacher(1, "   ", "Computação"),
      ).rejects.toThrow("INVALID_SIAPE_CODE");
    });

    it("should throw INVALID_TEACHING_AREA when teachingArea is empty", async () => {
      await expect(service.updateTeacher(1, "123", "   ")).rejects.toThrow(
        "INVALID_TEACHING_AREA",
      );
    });

    it("should update teacher", async () => {
      teacherRepositoryMock.findById.mockResolvedValue({ id: 1 });
      teacherRepositoryMock.update.mockResolvedValue({
        id: 1,
        siapeCode: "321",
        teachingArea: "Física",
      });

      const result = await service.updateTeacher(1, " 321 ", " Física ");

      expect(teacherRepositoryMock.update).toHaveBeenCalledWith(
        1,
        "321",
        "Física",
      );
      expect(result).toEqual({
        id: 1,
        siapeCode: "321",
        teachingArea: "Física",
      });
    });

    it("should map P2002 to TEACHER_SIAPE_ALREADY_EXISTS", async () => {
      teacherRepositoryMock.findById.mockResolvedValue({ id: 1 });
      teacherRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(service.updateTeacher(1, "321", "Física")).rejects.toThrow(
        "TEACHER_SIAPE_ALREADY_EXISTS",
      );
    });
  });

  describe("deleteTeacher", () => {
    it("should delete teacher and linked user in transaction", async () => {
      teacherRepositoryMock.findById.mockResolvedValue({ id: 1 });

      (prisma.$transaction as jest.Mock).mockImplementation(async (cb) => {
        const tx = {
          teacher: {
            delete: jest.fn(),
          },
          user: {
            delete: jest.fn(),
          },
        };

        await cb(tx);

        expect(tx.teacher.delete).toHaveBeenCalledWith({ where: { id: 1 } });
        expect(tx.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      });

      await service.deleteTeacher(1);

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it("should map P2003 to TEACHER_HAS_DEPENDENCIES", async () => {
      teacherRepositoryMock.findById.mockResolvedValue({ id: 1 });
      (prisma.$transaction as jest.Mock).mockRejectedValue({ code: "P2003" });

      await expect(service.deleteTeacher(1)).rejects.toThrow(
        "TEACHER_HAS_DEPENDENCIES",
      );
    });
  });

  describe("createUserAndTeacher", () => {
    it("should throw INVALID_FULL_NAME when fullName is invalid", async () => {
      await expect(
        service.createUserAndTeacher(
          "",
          "prof@email.com",
          "123456",
          "111",
          "Computação",
        ),
      ).rejects.toThrow("INVALID_FULL_NAME");
    });

    it("should throw INVALID_EMAIL when email is invalid", async () => {
      await expect(
        service.createUserAndTeacher(
          "Professor",
          "",
          "123456",
          "111",
          "Computação",
        ),
      ).rejects.toThrow("INVALID_EMAIL");
    });

    it("should throw INVALID_PASSWORD when password is invalid", async () => {
      await expect(
        service.createUserAndTeacher(
          "Professor",
          "prof@email.com",
          "",
          "111",
          "Computação",
        ),
      ).rejects.toThrow("INVALID_PASSWORD");
    });

    it("should throw INVALID_SIAPE_CODE when siapeCode is empty", async () => {
      await expect(
        service.createUserAndTeacher(
          "Professor",
          "prof@email.com",
          "123456",
          "   ",
          "Computação",
        ),
      ).rejects.toThrow("INVALID_SIAPE_CODE");
    });

    it("should throw INVALID_TEACHING_AREA when teachingArea is empty", async () => {
      await expect(
        service.createUserAndTeacher(
          "Professor",
          "prof@email.com",
          "123456",
          "111",
          "   ",
        ),
      ).rejects.toThrow("INVALID_TEACHING_AREA");
    });

    it("should create user and teacher in transaction", async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");

      (prisma.$transaction as jest.Mock).mockImplementation(async (cb) => {
        const tx = {
          user: {
            findUnique: jest.fn().mockResolvedValue(null),
            create: jest.fn().mockResolvedValue({
              id: 10,
              fullName: "Professor X",
              email: "prof@email.com",
              role: UserRole.TEACHER,
            }),
          },
          teacher: {
            create: jest.fn().mockResolvedValue({
              id: 10,
              siapeCode: "999999",
              teachingArea: "Computação",
            }),
          },
        };

        const result = await cb(tx);

        expect(tx.user.findUnique).toHaveBeenCalledWith({
          where: { email: "prof@email.com" },
        });
        expect(tx.user.create).toHaveBeenCalled();
        expect(tx.teacher.create).toHaveBeenCalled();

        return result;
      });

      const result = await service.createUserAndTeacher(
        "Professor X",
        "prof@email.com",
        "123456",
        "999999",
        "Computação",
      );

      expect(result).toEqual({
        user: {
          id: 10,
          fullName: "Professor X",
          email: "prof@email.com",
          role: UserRole.TEACHER,
        },
        teacher: {
          id: 10,
          siapeCode: "999999",
          teachingArea: "Computação",
        },
      });
    });

    it("should throw EMAIL_ALREADY_IN_USE when email already exists", async () => {
      (prisma.$transaction as jest.Mock).mockImplementation(async (cb) => {
        const tx = {
          user: {
            findUnique: jest.fn().mockResolvedValue({ id: 1 }),
          },
          teacher: {
            create: jest.fn(),
          },
        };

        return cb(tx);
      });

      await expect(
        service.createUserAndTeacher(
          "Professor X",
          "prof@email.com",
          "123456",
          "999999",
          "Computação",
        ),
      ).rejects.toThrow("EMAIL_ALREADY_IN_USE");
    });

    it("should map P2002 to TEACHER_SIAPE_ALREADY_EXISTS", async () => {
      (prisma.$transaction as jest.Mock).mockRejectedValue({ code: "P2002" });

      await expect(
        service.createUserAndTeacher(
          "Professor X",
          "prof@email.com",
          "123456",
          "999999",
          "Computação",
        ),
      ).rejects.toThrow("TEACHER_SIAPE_ALREADY_EXISTS");
    });
  });
});
