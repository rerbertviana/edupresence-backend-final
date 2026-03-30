import prisma from '../../prisma/client';

export class SubjectRepository {
  async findAll() {
    return prisma.subject.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findById(id: number) {
    return prisma.subject.findUnique({
      where: { id },
    });
  }

  async create(name: string, workload: number) {
    return prisma.subject.create({
      data: {
        name,
        workload,
      },
    });
  }

  async update(id: number, name: string, workload: number) {
    return prisma.subject.update({
      where: { id },
      data: {
        name,
        workload,
      },
    });
  }

  async delete(id: number) {
    return prisma.subject.delete({
      where: { id },
    });
  }
}
