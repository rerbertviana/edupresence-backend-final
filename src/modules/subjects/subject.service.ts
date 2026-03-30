import { SubjectRepository } from "./subject.repository";

export class SubjectService {
  constructor(private subjectRepository = new SubjectRepository()) {}

  async getAllSubjects() {
    return this.subjectRepository.findAll();
  }

  async getSubjectById(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("SUBJECT_NOT_FOUND");
    }

    const subject = await this.subjectRepository.findById(id);

    if (!subject) {
      throw new Error("SUBJECT_NOT_FOUND");
    }

    return subject;
  }

  async createSubject(name: string, workload: number) {
    if (!name || name.trim().length === 0) {
      throw new Error("INVALID_NAME");
    }

    if (!workload || isNaN(workload) || workload <= 0) {
      throw new Error("INVALID_WORKLOAD");
    }

    try {
      return await this.subjectRepository.create(name.trim(), workload);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("SUBJECT_NAME_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async updateSubject(id: number, name: string, workload: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("SUBJECT_NOT_FOUND");
    }

    if (!name || name.trim().length === 0) {
      throw new Error("INVALID_NAME");
    }

    if (!workload || isNaN(workload) || workload <= 0) {
      throw new Error("INVALID_WORKLOAD");
    }

    await this.getSubjectById(id);

    try {
      return await this.subjectRepository.update(id, name.trim(), workload);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2002"
      ) {
        throw new Error("SUBJECT_NAME_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async deleteSubject(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("SUBJECT_NOT_FOUND");
    }

    await this.getSubjectById(id);

    try {
      await this.subjectRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("SUBJECT_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
