import type { Request, Response } from "express";
import { UserService } from "./user.service";

function parseId(value: string | undefined): number {
  return Number(value);
}

export class UserController {
  constructor(private userService = new UserService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const users = await this.userService.getAllUsers();
      return res.json(users);
    } catch (error) {
      console.error("getAll users error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid user id" });
      }

      const user = await this.userService.getUserById(id);
      return res.json(user);
    } catch (error: any) {
      if (error instanceof Error && error.message === "USER_NOT_FOUND") {
        return res.status(404).json({ message: "User not found" });
      }

      console.error("getById user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { fullName, email, password, role } = req.body;

      const user = await this.userService.createUser(
        fullName,
        email,
        password,
        role,
      );

      return res.status(201).json(user);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "MISSING_FIELDS") {
          return res.status(400).json({
            message: "fullName, email, password and role are required",
          });
        }

        if (error.message === "INVALID_ROLE") {
          return res.status(400).json({
            message: "Invalid role. Allowed roles: ADMIN, TEACHER, STUDENT",
          });
        }

        if (error.message === "EMAIL_ALREADY_IN_USE") {
          return res.status(409).json({
            message: "Email is already in use",
          });
        }
      }

      console.error("create user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);
      const { fullName, email, role, password } = req.body;

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid user id" });
      }

      const user = await this.userService.updateUser(
        id,
        fullName,
        email,
        role,
        password,
      );

      return res.json(user);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "USER_NOT_FOUND") {
          return res.status(404).json({ message: "User not found" });
        }

        if (error.message === "MISSING_FIELDS") {
          return res.status(400).json({
            message: "fullName and email are required",
          });
        }

        if (error.message === "INVALID_ROLE") {
          return res.status(400).json({
            message: "Invalid role. Allowed roles: ADMIN, TEACHER, STUDENT",
          });
        }

        if (error.message === "EMAIL_ALREADY_IN_USE") {
          return res.status(409).json({
            message: "Email is already in use",
          });
        }
      }

      console.error("update user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid user id" });
      }

      await this.userService.deleteUser(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "USER_NOT_FOUND") {
          return res.status(404).json({ message: "User not found" });
        }

        if (error.message === "USER_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete user because it is linked to a student or teacher record.",
          });
        }
      }

      console.error("delete user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
