import prisma from "../../prisma/client";
import { EnrollmentRepository } from "./enrollment.repository";

export class EnrollmentService {
  constructor(private enrollmentRepository = new EnrollmentRepository()) {}

  async getAllEnrollments() {
    return this.enrollmentRepository.findAll();
  }

  async getEnrollmentById(id: number) {
    const enrollment = await this.enrollmentRepository.findById(id);

    if (!enrollment) {
      throw new Error("ENROLLMENT_NOT_FOUND");
    }

    return enrollment;
  }

  async createEnrollment(studentId: number, classSubjectId: number) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    if (!classSubjectId || isNaN(classSubjectId) || classSubjectId <= 0) {
      throw new Error("INVALID_CLASS_SUBJECT_ID");
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    const classSubject = await prisma.classSubject.findUnique({
      where: { id: classSubjectId },
      include: {
        class: true,
      },
    });

    if (!classSubject) {
      throw new Error("CLASS_SUBJECT_NOT_FOUND");
    }

    if (student.courseId !== classSubject.class.courseId) {
      throw new Error("STUDENT_COURSE_MISMATCH");
    }

    try {
      return await this.enrollmentRepository.create(studentId, classSubjectId);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("ENROLLMENT_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateEnrollment(
    id: number,
    studentId: number,
    classSubjectId: number,
  ) {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    if (!classSubjectId || isNaN(classSubjectId) || classSubjectId <= 0) {
      throw new Error("INVALID_CLASS_SUBJECT_ID");
    }

    await this.getEnrollmentById(id);

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new Error("STUDENT_NOT_FOUND");
    }

    const classSubject = await prisma.classSubject.findUnique({
      where: { id: classSubjectId },
      include: {
        class: true,
      },
    });

    if (!classSubject) {
      throw new Error("CLASS_SUBJECT_NOT_FOUND");
    }

    if (student.courseId !== classSubject.class.courseId) {
      throw new Error("STUDENT_COURSE_MISMATCH");
    }

    try {
      return await this.enrollmentRepository.update(
        id,
        studentId,
        classSubjectId,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("ENROLLMENT_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteEnrollment(id: number) {
    const enrollment = await this.getEnrollmentById(id);

    const existingAttendance = await prisma.attendance.findFirst({
      where: {
        studentId: enrollment.studentId,
        lesson: {
          classSubjectId: enrollment.classSubjectId,
        },
      },
    });

    if (existingAttendance) {
      throw new Error("ENROLLMENT_HAS_DEPENDENCIES");
    }

    try {
      await this.enrollmentRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("ENROLLMENT_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
