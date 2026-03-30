import type { Request } from "express";
import { createMockResponse } from "../../../mocks/http.mock";
import { AuthController } from "../../../../modules/auth/auth.controller";

describe("AuthController", () => {
  const authServiceMock = {
    login: jest.fn(),
  };

  let controller: AuthController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new AuthController(authServiceMock as any);
  });

  it("should return login result successfully", async () => {
    const req = {
      body: {
        email: "teste@email.com",
        password: "123456",
      },
    } as unknown as Request;

    const res = createMockResponse();

    const loginResult = {
      token: "fake-jwt-token",
      user: {
        id: 1,
        fullName: "Rebert",
        email: "teste@email.com",
        role: "ADMIN",
      },
    };

    authServiceMock.login.mockResolvedValue(loginResult);

    await controller.login(req, res);

    expect(authServiceMock.login).toHaveBeenCalledWith(
      "teste@email.com",
      "123456",
    );
    expect(res.json).toHaveBeenCalledWith(loginResult);
  });

  it("should return 400 when credentials are missing", async () => {
    const req = {
      body: {
        email: "",
        password: "",
      },
    } as unknown as Request;

    const res = createMockResponse();

    authServiceMock.login.mockRejectedValue(new Error("MISSING_CREDENTIALS"));

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Email and password are required",
    });
  });

  it("should return 401 when credentials are invalid", async () => {
    const req = {
      body: {
        email: "teste@email.com",
        password: "errada",
      },
    } as unknown as Request;

    const res = createMockResponse();

    authServiceMock.login.mockRejectedValue(new Error("INVALID_CREDENTIALS"));

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid email or password",
    });
  });

  it("should return 500 when JWT secret is not configured", async () => {
    const req = {
      body: {
        email: "teste@email.com",
        password: "123456",
      },
    } as unknown as Request;

    const res = createMockResponse();

    authServiceMock.login.mockRejectedValue(
      new Error("JWT_SECRET_NOT_CONFIGURED"),
    );

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "JWT secret not configured",
    });
  });

  it("should return 500 for unexpected errors", async () => {
    const req = {
      body: {
        email: "teste@email.com",
        password: "123456",
      },
    } as unknown as Request;

    const res = createMockResponse();

    authServiceMock.login.mockRejectedValue(new Error("UNKNOWN_ERROR"));

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal server error",
    });
  });
});
