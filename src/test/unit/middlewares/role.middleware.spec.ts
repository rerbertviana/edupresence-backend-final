import type { NextFunction, Request, Response } from "express";
import { requireRole } from "../../../middlewares/roleMiddleware";

function createMockResponse() {
  const res = {} as Response & {
    status: jest.Mock;
    json: jest.Mock;
  };

  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);

  return res;
}

describe("requireRole", () => {
  it("should return 401 when req.user is missing", () => {
    const middleware = requireRole(["ADMIN"]);

    const req = {} as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Unauthorized",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 403 when user role is not allowed", () => {
    const middleware = requireRole(["ADMIN"]);

    const req = {
      user: {
        userId: 1,
        role: "TEACHER",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: "Forbidden: insufficient permissions",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should call next when user role is allowed", () => {
    const middleware = requireRole(["ADMIN", "TEACHER"]);

    const req = {
      user: {
        userId: 1,
        role: "TEACHER",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it("should allow user when role exactly matches one allowed role", () => {
    const middleware = requireRole(["STUDENT"]);

    const req = {
      user: {
        userId: 2,
        role: "STUDENT",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should return 403 when allowedRoles is empty", () => {
    const middleware = requireRole([]);

    const req = {
      user: {
        userId: 1,
        role: "ADMIN",
      },
    } as unknown as Request;
    const res = createMockResponse();
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: "Forbidden: insufficient permissions",
    });
    expect(next).not.toHaveBeenCalled();
  });
});
