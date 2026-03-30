import { ClassShift } from "@prisma/client";
import prisma from "../../prisma/client";
import { ClassRepository } from "./class.repository";

export class ClassService {
  constructor(private classRepository = new ClassRepository()) {}

  async getAllClasses() {
    return this.classRepository.findAll();
  }

  async getClassById(id: number) {
    const classEntity = await this.classRepository.findById(id);

    if (!classEntity) {
      throw new Error("CLASS_NOT_FOUND");
    }

    return classEntity;
  }

  async createClass(courseId: number, semester: string, shift: string) {
    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    if (!semester || semester.trim().length === 0) {
      throw new Error("INVALID_SEMESTER");
    }

    const validShifts = Object.values(ClassShift);
    if (!shift || !validShifts.includes(shift as ClassShift)) {
      throw new Error("INVALID_SHIFT");
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    try {
      return await this.classRepository.create(
        courseId,
        semester.trim(),
        shift as ClassShift,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("CLASS_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateClass(
    id: number,
    courseId: number,
    semester: string,
    shift: string,
  ) {
    if (!courseId || isNaN(courseId) || courseId <= 0) {
      throw new Error("INVALID_COURSE_ID");
    }

    if (!semester || semester.trim().length === 0) {
      throw new Error("INVALID_SEMESTER");
    }

    const validShifts = Object.values(ClassShift);
    if (!shift || !validShifts.includes(shift as ClassShift)) {
      throw new Error("INVALID_SHIFT");
    }

    await this.getClassById(id);

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    try {
      return await this.classRepository.update(
        id,
        courseId,
        semester.trim(),
        shift as ClassShift,
      );
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("CLASS_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteClass(id: number) {
    await this.getClassById(id);

    try {
      await this.classRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("CLASS_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
