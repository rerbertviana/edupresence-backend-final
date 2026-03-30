import prisma from "../../prisma/client";

export class EnrollmentRepository {
  private includeFull() {
    return {
      student: {
        include: {
          user: true,
          course: true,
        },
      },
      classSubject: {
        include: {
          class: {
            include: {
              course: true,
            },
          },
          subject: true,
          teacher: {
            include: {
              user: true,
            },
          },
        },
      },
    };
  }

  async findAll() {
    return prisma.studentEnrollment.findMany({
      orderBy: { id: "asc" },
      include: this.includeFull(),
    });
  }

  async findById(id: number) {
    return prisma.studentEnrollment.findUnique({
      where: { id },
      include: this.includeFull(),
    });
  }

  async create(studentId: number, classSubjectId: number) {
    return prisma.studentEnrollment.create({
      data: {
        studentId,
        classSubjectId,
      },
      include: this.includeFull(),
    });
  }

  async update(id: number, studentId: number, classSubjectId: number) {
    return prisma.studentEnrollment.update({
      where: { id },
      data: {
        studentId,
        classSubjectId,
      },
      include: this.includeFull(),
    });
  }

  async delete(id: number) {
    return prisma.studentEnrollment.delete({
      where: { id },
    });
  }
}
