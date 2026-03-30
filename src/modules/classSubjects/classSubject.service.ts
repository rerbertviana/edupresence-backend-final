import prisma from "../../prisma/client";
import { ClassSubjectRepository } from "./classSubject.repository";

export class ClassSubjectService {
  constructor(private classSubjectRepository = new ClassSubjectRepository()) {}

  async getAllClassSubjects() {
    return this.classSubjectRepository.findAll();
  }

  async getClassSubjectsByCourseId(courseId: number) {
    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    return this.classSubjectRepository.findByCourseId(courseId);
  }

  async getClassSubjectById(id: number) {
    const classSubject = await this.classSubjectRepository.findById(id);

    if (!classSubject) {
      throw new Error("CLASS_SUBJECT_NOT_FOUND");
    }

    return classSubject;
  }

  async getClassSubjectsByTeacher(teacherId: number) {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    return this.classSubjectRepository.findByTeacher(teacherId);
  }

  async createClassSubject(
    classId: number,
    subjectId: number,
    teacherId: number,
  ) {
    if (!classId || isNaN(classId) || classId <= 0) {
      throw new Error("INVALID_CLASS_ID");
    }

    if (!subjectId || isNaN(subjectId) || subjectId <= 0) {
      throw new Error("INVALID_SUBJECT_ID");
    }

    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const classEntity = await prisma.class.findUnique({
      where: { id: classId },
    });

    if (!classEntity) {
      throw new Error("CLASS_NOT_FOUND");
    }

    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject) {
      throw new Error("SUBJECT_NOT_FOUND");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    try {
      return await this.classSubjectRepository.create(
        classId,
        subjectId,
        teacherId,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("CLASS_SUBJECT_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateClassSubject(
    id: number,
    classId: number,
    subjectId: number,
    teacherId: number,
  ) {
    if (!classId || isNaN(classId) || classId <= 0) {
      throw new Error("INVALID_CLASS_ID");
    }

    if (!subjectId || isNaN(subjectId) || subjectId <= 0) {
      throw new Error("INVALID_SUBJECT_ID");
    }

    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    await this.getClassSubjectById(id);

    const classEntity = await prisma.class.findUnique({
      where: { id: classId },
    });

    if (!classEntity) {
      throw new Error("CLASS_NOT_FOUND");
    }

    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
    });

    if (!subject) {
      throw new Error("SUBJECT_NOT_FOUND");
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      throw new Error("TEACHER_NOT_FOUND");
    }

    try {
      return await this.classSubjectRepository.update(
        id,
        classId,
        subjectId,
        teacherId,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("CLASS_SUBJECT_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteClassSubject(id: number) {
    await this.getClassSubjectById(id);

    try {
      await this.classSubjectRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("CLASS_SUBJECT_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
