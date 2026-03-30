import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { UserService } from "../../../../modules/users/user.service";

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

describe("UserService", () => {
  const userRepositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let service: UserService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UserService(userRepositoryMock as any);
  });

  describe("getAllUsers", () => {
    it("should return all users", async () => {
      userRepositoryMock.findAll.mockResolvedValue([{ id: 1 }]);

      const result = await service.getAllUsers();

      expect(userRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe("getUserById", () => {
    it("should throw USER_NOT_FOUND when id is invalid", async () => {
      await expect(service.getUserById(0)).rejects.toThrow("USER_NOT_FOUND");
    });

    it("should throw USER_NOT_FOUND when user does not exist", async () => {
      userRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getUserById(1)).rejects.toThrow("USER_NOT_FOUND");
    });

    it("should return user", async () => {
      userRepositoryMock.findById.mockResolvedValue({ id: 1 });

      const result = await service.getUserById(1);

      expect(userRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({ id: 1 });
    });
  });

  describe("createUser", () => {
    it("should throw MISSING_FIELDS when required fields are missing", async () => {
      await expect(
        service.createUser("", "user@email.com", "123456", "ADMIN"),
      ).rejects.toThrow("MISSING_FIELDS");
    });

    it("should throw INVALID_ROLE when role is invalid", async () => {
      await expect(
        service.createUser("User", "user@email.com", "123456", "OTHER"),
      ).rejects.toThrow("INVALID_ROLE");
    });

    it("should throw EMAIL_ALREADY_IN_USE when email already exists", async () => {
      userRepositoryMock.findByEmail.mockResolvedValue({ id: 1 });

      await expect(
        service.createUser("User", "user@email.com", "123456", UserRole.ADMIN),
      ).rejects.toThrow("EMAIL_ALREADY_IN_USE");
    });

    it("should create user", async () => {
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");
      userRepositoryMock.create.mockResolvedValue({
        id: 1,
        fullName: "User",
        email: "user@email.com",
        role: UserRole.ADMIN,
      });

      const result = await service.createUser(
        " User ",
        " user@email.com ",
        " 123456 ",
        UserRole.ADMIN,
      );

      expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(
        "user@email.com",
      );
      expect(bcrypt.hash).toHaveBeenCalledWith("123456", 10);
      expect(userRepositoryMock.create).toHaveBeenCalledWith(
        "User",
        "user@email.com",
        "hashed-password",
        UserRole.ADMIN,
      );
      expect(result).toEqual({
        id: 1,
        fullName: "User",
        email: "user@email.com",
        role: UserRole.ADMIN,
      });
    });
  });

  describe("updateUser", () => {
    it("should throw USER_NOT_FOUND when id is invalid", async () => {
      await expect(
        service.updateUser(0, "User", "user@email.com", "ADMIN"),
      ).rejects.toThrow("USER_NOT_FOUND");
    });

    it("should throw USER_NOT_FOUND when user does not exist", async () => {
      userRepositoryMock.findById.mockResolvedValue(null);

      await expect(
        service.updateUser(1, "User", "user@email.com", "ADMIN"),
      ).rejects.toThrow("USER_NOT_FOUND");
    });

    it("should throw INVALID_ROLE when role is invalid", async () => {
      userRepositoryMock.findById.mockResolvedValue({
        id: 1,
        email: "old@email.com",
      });

      await expect(
        service.updateUser(1, "User", "user@email.com", "OTHER"),
      ).rejects.toThrow("INVALID_ROLE");
    });

    it("should throw MISSING_FIELDS when fullName or email are missing", async () => {
      userRepositoryMock.findById.mockResolvedValue({
        id: 1,
        email: "old@email.com",
      });

      await expect(
        service.updateUser(1, "", "user@email.com", "ADMIN"),
      ).rejects.toThrow("MISSING_FIELDS");
    });

    it("should throw EMAIL_ALREADY_IN_USE when email is used by another user", async () => {
      userRepositoryMock.findById.mockResolvedValue({
        id: 1,
        email: "old@email.com",
      });
      userRepositoryMock.findByEmail.mockResolvedValue({
        id: 2,
        email: "user@email.com",
      });

      await expect(
        service.updateUser(1, "User", "user@email.com", "ADMIN"),
      ).rejects.toThrow("EMAIL_ALREADY_IN_USE");
    });

    it("should update user without password", async () => {
      userRepositoryMock.findById.mockResolvedValue({
        id: 1,
        email: "user@email.com",
      });
      userRepositoryMock.update.mockResolvedValue({
        id: 1,
        fullName: "User Updated",
      });

      const result = await service.updateUser(
        1,
        " User Updated ",
        " user@email.com ",
        UserRole.ADMIN,
      );

      expect(userRepositoryMock.update).toHaveBeenCalledWith(
        1,
        "User Updated",
        "user@email.com",
        UserRole.ADMIN,
        undefined,
      );
      expect(result).toEqual({
        id: 1,
        fullName: "User Updated",
      });
    });

    it("should update user with password", async () => {
      userRepositoryMock.findById.mockResolvedValue({
        id: 1,
        email: "old@email.com",
      });
      userRepositoryMock.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-password");
      userRepositoryMock.update.mockResolvedValue({
        id: 1,
        fullName: "User Updated",
      });

      const result = await service.updateUser(
        1,
        " User Updated ",
        " new@email.com ",
        UserRole.ADMIN,
        " 654321 ",
      );

      expect(bcrypt.hash).toHaveBeenCalledWith("654321", 10);
      expect(userRepositoryMock.update).toHaveBeenCalledWith(
        1,
        "User Updated",
        "new@email.com",
        UserRole.ADMIN,
        "hashed-password",
      );
      expect(result).toEqual({
        id: 1,
        fullName: "User Updated",
      });
    });
  });

  describe("deleteUser", () => {
    it("should throw USER_NOT_FOUND when id is invalid", async () => {
      await expect(service.deleteUser(0)).rejects.toThrow("USER_NOT_FOUND");
    });

    it("should delete user", async () => {
      userRepositoryMock.findById.mockResolvedValue({ id: 1 });
      userRepositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteUser(1);

      expect(userRepositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should map P2003 to USER_HAS_DEPENDENCIES", async () => {
      userRepositoryMock.findById.mockResolvedValue({ id: 1 });
      userRepositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteUser(1)).rejects.toThrow(
        "USER_HAS_DEPENDENCIES",
      );
    });
  });
});
