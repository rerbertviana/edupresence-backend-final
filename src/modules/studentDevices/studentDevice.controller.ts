import type { Request, Response } from "express";
import prisma from "../../prisma/client";
import { StudentDeviceService } from "./studentDevice.service";

type AuthUser = {
  userId: number;
  role: string;
};

async function getLoggedStudentId(req: Request): Promise<number> {
  const user = (req as any).user as AuthUser | undefined;

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  if (user.role !== "STUDENT") {
    throw new Error("FORBIDDEN_ROLE");
  }

  const student = await prisma.student.findUnique({
    where: { id: user.userId },
    select: { id: true },
  });

  if (!student) {
    throw new Error("STUDENT_NOT_FOUND_FOR_USER");
  }

  return student.id;
}

export class StudentDeviceController {
  constructor(private studentDeviceService = new StudentDeviceService()) {}

  async getByStudent(req: Request, res: Response) {
    try {
      const studentId = await getLoggedStudentId(req);

      const devices =
        await this.studentDeviceService.getDevicesByStudent(studentId);

      return res.json(devices);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "FORBIDDEN_ROLE"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (
          error.message === "STUDENT_NOT_FOUND" ||
          error.message === "STUDENT_NOT_FOUND_FOR_USER"
        ) {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }
      }

      console.error("getByStudent error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getAllByStudent(req: Request, res: Response) {
    try {
      const studentId = await getLoggedStudentId(req);

      const devices =
        await this.studentDeviceService.getAllDevicesByStudent(studentId);

      return res.json(devices);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "FORBIDDEN_ROLE"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (
          error.message === "STUDENT_NOT_FOUND" ||
          error.message === "STUDENT_NOT_FOUND_FOR_USER"
        ) {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }
      }

      console.error("getAllByStudent error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const studentId = await getLoggedStudentId(req);
      const { deviceHash } = req.body;

      const device = await this.studentDeviceService.registerDevice(
        studentId,
        deviceHash,
      );

      return res.status(201).json(device);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "FORBIDDEN_ROLE"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (
          error.message === "STUDENT_NOT_FOUND" ||
          error.message === "STUDENT_NOT_FOUND_FOR_USER"
        ) {
          return res.status(404).json({ message: "Student not found" });
        }

        if (error.message === "INVALID_STUDENT_ID") {
          return res.status(400).json({ message: "Invalid student id" });
        }

        if (error.message === "INVALID_DEVICE_HASH") {
          return res.status(400).json({ message: "Invalid device hash" });
        }

        if (error.message === "DEVICE_ALREADY_ACTIVE") {
          return res.status(409).json({
            message:
              "This device is already registered and active for the student",
          });
        }
      }

      console.error("create student device error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const { isActive } = req.body;

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid device id" });
      }

      if (typeof isActive !== "boolean") {
        return res.status(400).json({ message: "isActive must be a boolean" });
      }

      const studentId = await getLoggedStudentId(req);

      const device = await prisma.studentDevice.findUnique({
        where: { id },
        select: { id: true, studentId: true },
      });

      if (!device || device.studentId !== studentId) {
        return res.status(404).json({ message: "Device not found" });
      }

      const updated = await this.studentDeviceService.updateDeviceStatus(
        id,
        isActive,
      );

      return res.json(updated);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "FORBIDDEN_ROLE"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (error.message === "INVALID_DEVICE_ID") {
          return res.status(400).json({ message: "Invalid device id" });
        }

        if (error.message === "DEVICE_NOT_FOUND") {
          return res.status(404).json({ message: "Device not found" });
        }

        if (error.message === "DEVICE_ALREADY_ACTIVE") {
          return res.status(409).json({
            message: "Device is already active",
          });
        }

        if (error.message === "DEVICE_ALREADY_INACTIVE") {
          return res.status(409).json({
            message: "Device is already inactive",
          });
        }
      }

      console.error("update student device status error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async remove(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid device id" });
      }

      const studentId = await getLoggedStudentId(req);

      const device = await prisma.studentDevice.findUnique({
        where: { id },
        select: { id: true, studentId: true },
      });

      if (!device || device.studentId !== studentId) {
        return res.status(404).json({ message: "Device not found" });
      }

      const updated = await this.studentDeviceService.removeDevice(id);

      return res.json(updated);
    } catch (error: any) {
      if (error instanceof Error) {
        if (
          error.message === "UNAUTHORIZED" ||
          error.message === "FORBIDDEN_ROLE"
        ) {
          return res.status(401).json({ message: "Unauthorized" });
        }

        if (error.message === "INVALID_DEVICE_ID") {
          return res.status(400).json({ message: "Invalid device id" });
        }

        if (error.message === "DEVICE_NOT_FOUND") {
          return res.status(404).json({ message: "Device not found" });
        }
      }

      console.error("remove student device error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
