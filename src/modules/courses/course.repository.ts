import prisma from '../../prisma/client';

export class CourseRepository {
  async findAll() {
    return prisma.course.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findById(id: number) {
    return prisma.course.findUnique({
      where: { id },
    });
  }

  async create(name: string) {
    return prisma.course.create({
      data: { name },
    });
  }

  async update(id: number, name: string) {
    return prisma.course.update({
      where: { id },
      data: { name },
    });
  }

  async delete(id: number) {
    return prisma.course.delete({
      where: { id },
    });
  }
}
