import { CourseRepository } from "./course.repository";

export class CourseService {
  constructor(private courseRepository = new CourseRepository()) {}

  async getAllCourses() {
    return this.courseRepository.findAll();
  }

  async getCourseById(id: number) {
    const course = await this.courseRepository.findById(id);

    if (!course) {
      throw new Error("COURSE_NOT_FOUND");
    }

    return course;
  }

  async createCourse(name: string) {
    if (!name || name.trim().length === 0) {
      throw new Error("INVALID_NAME");
    }

    try {
      return await this.courseRepository.create(name.trim());
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("COURSE_NAME_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateCourse(id: number, name: string) {
    if (!name || name.trim().length === 0) {
      throw new Error("INVALID_NAME");
    }

    await this.getCourseById(id);

    try {
      return await this.courseRepository.update(id, name.trim());
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("COURSE_NAME_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteCourse(id: number) {
    await this.getCourseById(id);

    try {
      await this.courseRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("COURSE_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
