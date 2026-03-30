import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../../../middlewares/authMiddleware";

jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

function createMockResponse() {
  const res = {} as Response & {
    status: jest.Mock;
    json: jest.Mock;
  };

  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);

  return res;
}

describe("authMiddleware", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      JWT_SECRET: "test-secret",
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("should return 401 when authorization header is missing", () => {
    const req = {
      headers: {},
    } as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid Authorization header",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 401 when authorization header does not start with Bearer", () => {
    const req = {
      headers: {
        authorization: "Basic abc123",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Missing or invalid Authorization header",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 500 when JWT_SECRET is not configured", () => {
    delete process.env.JWT_SECRET;

    const req = {
      headers: {
        authorization: "Bearer valid-token",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "JWT secret not configured",
    });
    expect(next).not.toHaveBeenCalled();
    expect(jwt.verify).not.toHaveBeenCalled();
  });

  it("should set req.user and call next when token is valid", () => {
    (jwt.verify as jest.Mock).mockReturnValue({
      userId: 1,
      role: "ADMIN",
    });

    const req = {
      headers: {
        authorization: "Bearer valid-token",
      },
    } as unknown as Request & {
      user?: { userId: number; role: string };
    };
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith("valid-token", "test-secret");
    expect(req.user).toEqual({
      userId: 1,
      role: "ADMIN",
    });
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should return 401 when jwt.verify throws", () => {
    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error("invalid token");
    });

    const req = {
      headers: {
        authorization: "Bearer invalid-token",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith("invalid-token", "test-secret");
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid or expired token",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
