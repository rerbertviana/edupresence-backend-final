import prisma from "../../prisma/client";
import { ClassShift } from "@prisma/client";

export class ClassRepository {
  async findAll() {
    return prisma.class.findMany({
      orderBy: { id: "asc" },
      include: {
        course: true,
      },
    });
  }

  async findById(id: number) {
    return prisma.class.findUnique({
      where: { id },
      include: {
        course: true,
      },
    });
  }

  async create(courseId: number, semester: string, shift: ClassShift) {
    return prisma.class.create({
      data: {
        courseId,
        semester,
        shift,
      },
      include: {
        course: true,
      },
    });
  }

  async update(
    id: number,
    courseId: number,
    semester: string,
    shift: ClassShift
  ) {
    return prisma.class.update({
      where: { id },
      data: {
        courseId,
        semester,
        shift,
      },
      include: {
        course: true,
      },
    });
  }

  async delete(id: number) {
    return prisma.class.delete({
      where: { id },
    });
  }
}
