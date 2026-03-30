import prisma from "../../prisma/client";

export class ClassSubjectRepository {
  private includeFull() {
    return {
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
    };
  }

  async findAll() {
    return prisma.classSubject.findMany({
      orderBy: { id: "asc" },
      include: this.includeFull(),
    });
  }

  async findByCourseId(courseId: number) {
    return prisma.classSubject.findMany({
      where: {
        class: {
          courseId,
        },
      },
      orderBy: { id: "asc" },
      include: this.includeFull(),
    });
  }

  async findById(id: number) {
    return prisma.classSubject.findUnique({
      where: { id },
      include: this.includeFull(),
    });
  }

  async findByTeacher(teacherId: number) {
    return prisma.classSubject.findMany({
      where: {
        teacherId,
      },
      orderBy: { id: "asc" },
      include: this.includeFull(),
    });
  }

  async create(classId: number, subjectId: number, teacherId: number) {
    return prisma.classSubject.create({
      data: {
        classId,
        subjectId,
        teacherId,
      },
      include: this.includeFull(),
    });
  }

  async update(
    id: number,
    classId: number,
    subjectId: number,
    teacherId: number,
  ) {
    return prisma.classSubject.update({
      where: { id },
      data: {
        classId,
        subjectId,
        teacherId,
      },
      include: this.includeFull(),
    });
  }

  async delete(id: number) {
    return prisma.classSubject.delete({
      where: { id },
    });
  }
}
