import prisma from "../../prisma/client";

export class TeacherRepository {
  async findAll() {
    return prisma.teacher.findMany({
      orderBy: { id: "asc" },
      include: {
        user: true,
      },
    });
  }

  async findById(id: number) {
    return prisma.teacher.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
  }

  async create(
    id: number,
    siapeCode: string | null,
    teachingArea: string | null
  ) {
    return prisma.teacher.create({
      data: {
        id,
        siapeCode,
        teachingArea,
      },
      include: {
        user: true,
      },
    });
  }

  async update(
    id: number,
    siapeCode: string | null,
    teachingArea: string | null
  ) {
    return prisma.teacher.update({
      where: { id },
      data: {
        siapeCode,
        teachingArea,
      },
      include: {
        user: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.teacher.delete({
      where: { id },
    });
  }
}
