import prisma from "../../prisma/client";

export class UserRepository {
  async findAll() {
    return prisma.user.findMany({
      orderBy: { id: "asc" },
    });
  }

  async findById(id: number) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(
    fullName: string,
    email: string,
    passwordHash: string | null,
    role: string
  ) {
    return prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        role: role as any,
      },
    });
  }

  async update(
    id: number,
    fullName: string,
    email: string,
    role: string,
    passwordHash?: string | null
  ) {
    return prisma.user.update({
      where: { id },
      data: {
        fullName,
        email,
        role: role as any,
        ...(passwordHash !== undefined ? { passwordHash } : {}),
      },
    });
  }

  async delete(id: number) {
    return prisma.user.delete({
      where: { id },
    });
  }
}
