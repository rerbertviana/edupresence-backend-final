import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { UserController } from "../../../../modules/users/user.controller";

describe("UserController", () => {
  const userServiceMock = {
    getAllUsers: jest.fn(),
    getUserById: jest.fn(),
    createUser: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  };

  let controller: UserController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new UserController(userServiceMock as any);
  });

  describe("getAll", () => {
    it("should return all users", async () => {
      const req = {} as Request;
      const res = createMockResponse();

      userServiceMock.getAllUsers.mockResolvedValue([]);

      await controller.getAll(req, res);

      expect(userServiceMock.getAllUsers).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith([]);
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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid user id" });
    });

    it("should return user", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      const user = { id: 1 };
      userServiceMock.getUserById.mockResolvedValue(user);

      await controller.getById(req, res);

      expect(userServiceMock.getUserById).toHaveBeenCalledWith(1);
      expect(res.json).toHaveBeenCalledWith(user);
    });

    it("should map USER_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.getUserById.mockRejectedValue(
        new Error("USER_NOT_FOUND"),
      );

      await controller.getById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });
  });

  describe("create", () => {
    it("should create user and return 201", async () => {
      const req = {
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          password: "123456",
          role: "STUDENT",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const user = { id: 1 };
      userServiceMock.createUser.mockResolvedValue(user);

      await controller.create(req, res);

      expect(userServiceMock.createUser).toHaveBeenCalledWith(
        "Rebert",
        "rebert@email.com",
        "123456",
        "STUDENT",
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(user);
    });

    it("should map MISSING_FIELDS to 400", async () => {
      const req = {
        body: {
          fullName: "",
          email: "",
          password: "",
          role: "",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.createUser.mockRejectedValue(new Error("MISSING_FIELDS"));

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "fullName, email, password and role are required",
      });
    });

    it("should map INVALID_ROLE to 400", async () => {
      const req = {
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          password: "123456",
          role: "OTHER",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.createUser.mockRejectedValue(new Error("INVALID_ROLE"));

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid role. Allowed roles: ADMIN, TEACHER, STUDENT",
      });
    });

    it("should map EMAIL_ALREADY_IN_USE to 409", async () => {
      const req = {
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          password: "123456",
          role: "STUDENT",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.createUser.mockRejectedValue(
        new Error("EMAIL_ALREADY_IN_USE"),
      );

      await controller.create(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Email is already in use",
      });
    });
  });

  describe("update", () => {
    it("should return 400 when id is invalid", async () => {
      const req = {
        params: { id: "abc" },
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          role: "ADMIN",
        },
      } as unknown as Request;
      const res = createMockResponse();

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid user id" });
    });

    it("should update user", async () => {
      const req = {
        params: { id: "1" },
        body: {
          fullName: "Rebert Brito",
          email: "rebert@email.com",
          role: "ADMIN",
          password: "654321",
        },
      } as unknown as Request;
      const res = createMockResponse();

      const user = { id: 1 };
      userServiceMock.updateUser.mockResolvedValue(user);

      await controller.update(req, res);

      expect(userServiceMock.updateUser).toHaveBeenCalledWith(
        1,
        "Rebert Brito",
        "rebert@email.com",
        "ADMIN",
        "654321",
      );
      expect(res.json).toHaveBeenCalledWith(user);
    });

    it("should map USER_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          role: "ADMIN",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.updateUser.mockRejectedValue(new Error("USER_NOT_FOUND"));

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("should map MISSING_FIELDS to 400", async () => {
      const req = {
        params: { id: "1" },
        body: {
          fullName: "",
          email: "",
          role: "ADMIN",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.updateUser.mockRejectedValue(new Error("MISSING_FIELDS"));

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "fullName and email are required",
      });
    });

    it("should map INVALID_ROLE to 400", async () => {
      const req = {
        params: { id: "1" },
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          role: "OTHER",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.updateUser.mockRejectedValue(new Error("INVALID_ROLE"));

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid role. Allowed roles: ADMIN, TEACHER, STUDENT",
      });
    });

    it("should map EMAIL_ALREADY_IN_USE to 409", async () => {
      const req = {
        params: { id: "1" },
        body: {
          fullName: "Rebert",
          email: "rebert@email.com",
          role: "ADMIN",
        },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.updateUser.mockRejectedValue(
        new Error("EMAIL_ALREADY_IN_USE"),
      );

      await controller.update(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message: "Email is already in use",
      });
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
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid user id" });
    });

    it("should delete user and return 204", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.deleteUser.mockResolvedValue(undefined);

      await controller.delete(req, res);

      expect(userServiceMock.deleteUser).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it("should map USER_NOT_FOUND to 404", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.deleteUser.mockRejectedValue(new Error("USER_NOT_FOUND"));

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("should map USER_HAS_DEPENDENCIES to 409", async () => {
      const req = {
        params: { id: "1" },
      } as unknown as Request;
      const res = createMockResponse();

      userServiceMock.deleteUser.mockRejectedValue(
        new Error("USER_HAS_DEPENDENCIES"),
      );

      await controller.delete(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        message:
          "Cannot delete user because it is linked to a student or teacher record.",
      });
    });
  });
});
