import prisma from "../../prisma/client";
import { StudentDeviceRepository } from "./studentDevice.repository";

export class StudentDeviceService {
  constructor(
    private studentDeviceRepository = new StudentDeviceRepository(),
  ) {}

  async getDevicesByStudent(studentId: number) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true },
    });

    if (!student) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    return this.studentDeviceRepository.findActiveByStudent(studentId);
  }

  async getAllDevicesByStudent(studentId: number) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true },
    });

    if (!student) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    return this.studentDeviceRepository.findAllByStudent(studentId);
  }

  async registerDevice(studentId: number, deviceHash: string) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    const trimmedHash = deviceHash?.trim();

    if (!trimmedHash) {
      throw new Error("INVALID_DEVICE_HASH");
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { id: true },
    });

    if (!student) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    const existing = await this.studentDeviceRepository.findByStudentAndHash(
      studentId,
      trimmedHash,
    );

    if (existing) {
      if (existing.isActive) {
        throw new Error("DEVICE_ALREADY_ACTIVE");
      }

      return this.studentDeviceRepository.setActive(existing.id, true);
    }

    return this.studentDeviceRepository.create(studentId, trimmedHash);
  }

  async removeDevice(deviceId: number) {
    if (!deviceId || isNaN(deviceId) || deviceId <= 0) {
      throw new Error("INVALID_DEVICE_ID");
    }

    const existing = await this.studentDeviceRepository.findById(deviceId);

    if (!existing) {
      throw new Error("DEVICE_NOT_FOUND");
    }

    if (!existing.isActive) {
      return existing;
    }

    return this.studentDeviceRepository.setActive(deviceId, false);
  }

  async updateDeviceStatus(deviceId: number, isActive: boolean) {
    if (!deviceId || isNaN(deviceId) || deviceId <= 0) {
      throw new Error("INVALID_DEVICE_ID");
    }

    const existing = await this.studentDeviceRepository.findById(deviceId);

    if (!existing) {
      throw new Error("DEVICE_NOT_FOUND");
    }

    if (existing.isActive === isActive) {
      if (isActive) {
        throw new Error("DEVICE_ALREADY_ACTIVE");
      }

      throw new Error("DEVICE_ALREADY_INACTIVE");
    }

    return this.studentDeviceRepository.setActive(deviceId, isActive);
  }
}
