import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import prisma from "../../prisma/client";
import { StudentRepository } from "./student.repository";

export class StudentService {
  constructor(private studentRepository = new StudentRepository()) {}

  async getAllStudents() {
    return this.studentRepository.findAll();
  }

  async getStudentsByCourseId(courseId: number) {
    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    return this.studentRepository.findByCourseId(courseId);
  }

  async getStudentById(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    const student = await this.studentRepository.findById(id);

    if (!student) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    return student;
  }

  async createUserAndStudent(
    fullName: string,
    email: string,
    password: string,
    registrationNumber: string,
    courseId: number,
    currentSemester: number,
  ) {
    if (!fullName || fullName.trim().length === 0) {
      throw new Error("INVALID_FULL_NAME");
    }

    if (!email || email.trim().length === 0) {
      throw new Error("INVALID_EMAIL");
    }

    if (!password || password.trim().length === 0) {
      throw new Error("INVALID_PASSWORD");
    }

    if (!registrationNumber || registrationNumber.trim().length === 0) {
      throw new Error("INVALID_REGISTRATION_NUMBER");
    }

    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    if (!currentSemester || isNaN(currentSemester) || currentSemester <= 0) {
      throw new Error("INVALID_CURRENT_SEMESTER");
    }

    try {
      return await prisma.$transaction(async (tx) => {
        const existingUser = await tx.user.findUnique({
          where: { email: email.trim() },
        });

        if (existingUser) {
          throw new Error("EMAIL_ALREADY_IN_USE");
        }

        const course = await tx.course.findUnique({
          where: { id: courseId },
          select: { id: true },
        });

        if (!course) {
          throw new Error("COURSE_NOT_FOUND");
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await tx.user.create({
          data: {
            fullName: fullName.trim(),
            email: email.trim(),
            passwordHash,
            role: UserRole.STUDENT,
          },
        });

        const student = await tx.student.create({
          data: {
            id: user.id,
            registrationNumber: registrationNumber.trim(),
            courseId,
            currentSemester,
          },
          include: {
            user: true,
            course: true,
          },
        });

        return { user, student };
      });
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("STUDENT_REGISTRATION_ALREADY_EXISTS");
      }

      if (error instanceof Error) {
        throw error;
      }

      throw error;
    }
  }

  async createStudent(
    userId: number,
    registrationNumber: string,
    courseId: number,
    currentSemester: number,
  ) {
    if (!userId || isNaN(userId) || userId <= 0) {
      throw new Error("INVALID_USER_ID");
    }

    if (!registrationNumber || registrationNumber.trim().length === 0) {
      throw new Error("INVALID_REGISTRATION_NUMBER");
    }

    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    if (!currentSemester || isNaN(currentSemester) || currentSemester <= 0) {
      throw new Error("INVALID_CURRENT_SEMESTER");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { student: true },
    });

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    if (user.role !== UserRole.STUDENT) {
      throw new Error("USER_ROLE_MUST_BE_STUDENT");
    }

    if (user.student) {
      throw new Error("USER_ALREADY_HAS_STUDENT");
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    try {
      return await this.studentRepository.create(
        userId,
        registrationNumber.trim(),
        courseId,
        currentSemester,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("STUDENT_REGISTRATION_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateStudent(
    id: number,
    registrationNumber: string,
    courseId: number,
    currentSemester: number,
  ) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    if (!registrationNumber || registrationNumber.trim().length === 0) {
      throw new Error("INVALID_REGISTRATION_NUMBER");
    }

    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    if (!currentSemester || isNaN(currentSemester) || currentSemester <= 0) {
      throw new Error("INVALID_CURRENT_SEMESTER");
    }

    const existingStudent = await this.getStudentById(id);

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    if (courseId !== existingStudent.courseId) {
      const existingEnrollment = await prisma.studentEnrollment.findFirst({
        where: { studentId: id },
        select: { id: true },
      });

      if (existingEnrollment) {
        throw new Error("STUDENT_CANNOT_CHANGE_COURSE_WITH_ENROLLMENTS");
      }
    }

    try {
      return await this.studentRepository.update(
        id,
        registrationNumber.trim(),
        courseId,
        currentSemester,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("STUDENT_REGISTRATION_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteStudent(id: number) {
    await this.getStudentById(id);

    try {
      await prisma.$transaction(async (tx) => {
        await tx.student.delete({ where: { id } });
        await tx.user.delete({ where: { id } });
      });
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("STUDENT_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
