import prisma from "../../prisma/client";

export class StudentDeviceRepository {
  async findActiveByStudent(studentId: number) {
    return prisma.studentDevice.findMany({
      where: {
        studentId,
        isActive: true,
      },
      orderBy: {
        registeredAt: "desc",
      },
    });
  }

  async findAllByStudent(studentId: number) {
    return prisma.studentDevice.findMany({
      where: {
        studentId,
      },
      orderBy: {
        registeredAt: "desc",
      },
    });
  }

  async findById(id: number) {
    return prisma.studentDevice.findUnique({
      where: { id },
    });
  }

  async findByStudentAndHash(studentId: number, deviceHash: string) {
    return prisma.studentDevice.findUnique({
      where: {
        studentId_deviceHash: {
          studentId,
          deviceHash,
        },
      },
    });
  }

  async create(studentId: number, deviceHash: string) {
    return prisma.studentDevice.create({
      data: {
        studentId,
        deviceHash,
      },
    });
  }

  async setActive(id: number, isActive: boolean) {
    return prisma.studentDevice.update({
      where: { id },
      data: {
        isActive,
      },
    });
  }
}
