import prisma from "../../prisma/client";

export class StudentRepository {
  private includeFull() {
    return {
      user: true,
      course: true,
    };
  }

  async findAll() {
    return prisma.student.findMany({
      orderBy: { id: "asc" },
      include: this.includeFull(),
    });
  }

  async findByCourseId(courseId: number) {
    return prisma.student.findMany({
      where: { courseId },
      orderBy: { id: "asc" },
      include: this.includeFull(),
    });
  }

  async findById(id: number) {
    return prisma.student.findUnique({
      where: { id },
      include: this.includeFull(),
    });
  }

  async create(
    id: number,
    registrationNumber: string,
    courseId: number,
    currentSemester: number,
  ) {
    return prisma.student.create({
      data: {
        id,
        registrationNumber,
        courseId,
        currentSemester,
      },
      include: this.includeFull(),
    });
  }

  async update(
    id: number,
    registrationNumber: string,
    courseId: number,
    currentSemester: number,
  ) {
    return prisma.student.update({
      where: { id },
      data: {
        registrationNumber,
        courseId,
        currentSemester,
      },
      include: this.includeFull(),
    });
  }

  async delete(id: number) {
    return prisma.student.delete({
      where: { id },
    });
  }
}
