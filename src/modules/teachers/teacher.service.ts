import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import prisma from "../../prisma/client";
import { TeacherRepository } from "./teacher.repository";

export class TeacherService {
  constructor(private teacherRepository = new TeacherRepository()) {}

  async getAllTeachers() {
    return this.teacherRepository.findAll();
  }

  async getTeacherById(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    const teacher = await this.teacherRepository.findById(id);

    if (!teacher) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    return teacher;
  }

  async createTeacher(
    userId: number,
    siapeCode?: string | null,
    teachingArea?: string | null,
  ) {
    if (!userId || isNaN(userId) || userId <= 0) {
      throw new Error("INVALID_USER_ID");
    }

    const trimmedSiape =
      siapeCode !== undefined && siapeCode !== null ? siapeCode.trim() : null;

    const trimmedTeachingArea =
      teachingArea !== undefined && teachingArea !== null
        ? teachingArea.trim()
        : null;

    if (trimmedSiape !== null && trimmedSiape.length === 0) {
      throw new Error("INVALID_SIAPE_CODE");
    }

    if (trimmedTeachingArea !== null && trimmedTeachingArea.length === 0) {
      throw new Error("INVALID_TEACHING_AREA");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    if (user.role !== UserRole.TEACHER) {
      throw new Error("USER_NOT_TEACHER");
    }

    const existingTeacher = await this.teacherRepository.findById(userId);

    if (existingTeacher) {
      throw new Error("TEACHER_ALREADY_EXISTS");
    }

    try {
      return await this.teacherRepository.create(
        userId,
        trimmedSiape,
        trimmedTeachingArea,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("TEACHER_SIAPE_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateTeacher(
    id: number,
    siapeCode?: string | null,
    teachingArea?: string | null,
  ) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    const trimmedSiape =
      siapeCode !== undefined && siapeCode !== null ? siapeCode.trim() : null;

    const trimmedTeachingArea =
      teachingArea !== undefined && teachingArea !== null
        ? teachingArea.trim()
        : null;

    if (trimmedSiape !== null && trimmedSiape.length === 0) {
      throw new Error("INVALID_SIAPE_CODE");
    }

    if (trimmedTeachingArea !== null && trimmedTeachingArea.length === 0) {
      throw new Error("INVALID_TEACHING_AREA");
    }

    await this.getTeacherById(id);

    try {
      return await this.teacherRepository.update(
        id,
        trimmedSiape,
        trimmedTeachingArea,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("TEACHER_SIAPE_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteTeacher(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    await this.getTeacherById(id);

    try {
      await prisma.$transaction(async (tx) => {
        await tx.teacher.delete({ where: { id } });
        await tx.user.delete({ where: { id } });
      });
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("TEACHER_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }

  async createUserAndTeacher(
    fullName: string,
    email: string,
    password: string,
    siapeCode?: string | null,
    teachingArea?: string | null,
  ) {
    const name = (fullName ?? "").trim();
    const mail = (email ?? "").trim();
    const pass = (password ?? "").trim();

    const trimmedSiape =
      siapeCode !== undefined && siapeCode !== null ? siapeCode.trim() : null;

    const trimmedTeachingArea =
      teachingArea !== undefined && teachingArea !== null
        ? teachingArea.trim()
        : null;

    if (!name) {
      throw new Error("INVALID_FULL_NAME");
    }

    if (!mail) {
      throw new Error("INVALID_EMAIL");
    }

    if (!pass) {
      throw new Error("INVALID_PASSWORD");
    }

    if (trimmedSiape !== null && trimmedSiape.length === 0) {
      throw new Error("INVALID_SIAPE_CODE");
    }

    if (trimmedTeachingArea !== null && trimmedTeachingArea.length === 0) {
      throw new Error("INVALID_TEACHING_AREA");
    }

    try {
      return await prisma.$transaction(async (tx) => {
        const existingUser = await tx.user.findUnique({
          where: { email: mail },
        });

        if (existingUser) {
          throw new Error("EMAIL_ALREADY_IN_USE");
        }

        const passwordHash = await bcrypt.hash(pass, 10);

        const user = await tx.user.create({
          data: {
            fullName: name,
            email: mail,
            passwordHash,
            role: UserRole.TEACHER,
          },
        });

        const teacher = await tx.teacher.create({
          data: {
            id: user.id,
            siapeCode: trimmedSiape,
            teachingArea: trimmedTeachingArea,
          },
          include: { user: true },
        });

        return { user, teacher };
      });
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("TEACHER_SIAPE_ALREADY_EXISTS");
      }

      if (error instanceof Error) {
        throw error;
      }

      throw error;
    }
  }
}
