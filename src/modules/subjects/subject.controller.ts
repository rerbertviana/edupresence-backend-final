import type { Request, Response } from "express";
import { SubjectService } from "./subject.service";

function parseId(value: string | undefined): number {
  return Number(value);
}

export class SubjectController {
  constructor(private subjectService = new SubjectService()) {}

  async getAll(_req: Request, res: Response) {
    try {
      const subjects = await this.subjectService.getAllSubjects();
      return res.json(subjects);
    } catch (error) {
      console.error("getAll subjects error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid subject id" });
      }

      const subject = await this.subjectService.getSubjectById(id);
      return res.json(subject);
    } catch (error: any) {
      if (error instanceof Error && error.message === "SUBJECT_NOT_FOUND") {
        return res.status(404).json({ message: "Subject not found" });
      }

      console.error("getById subject error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const { name, workload } = req.body;
      const numericWorkload = Number(workload);

      const subject = await this.subjectService.createSubject(
        name,
        numericWorkload,
      );

      return res.status(201).json(subject);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_NAME") {
          return res.status(400).json({ message: "Invalid subject name" });
        }

        if (error.message === "INVALID_WORKLOAD") {
          return res.status(400).json({ message: "Invalid subject workload" });
        }

        if (error.message === "SUBJECT_NAME_ALREADY_EXISTS") {
          return res
            .status(409)
            .json({ message: "Subject name already exists" });
        }
      }

      console.error("create subject error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);
      const { name, workload } = req.body;

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid subject id" });
      }

      const numericWorkload = Number(workload);

      const subject = await this.subjectService.updateSubject(
        id,
        name,
        numericWorkload,
      );

      return res.json(subject);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "INVALID_NAME") {
          return res.status(400).json({ message: "Invalid subject name" });
        }

        if (error.message === "INVALID_WORKLOAD") {
          return res.status(400).json({ message: "Invalid subject workload" });
        }

        if (error.message === "SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Subject not found" });
        }

        if (error.message === "SUBJECT_NAME_ALREADY_EXISTS") {
          return res
            .status(409)
            .json({ message: "Subject name already exists" });
        }
      }

      console.error("update subject error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const id = parseId(req.params.id);

      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid subject id" });
      }

      await this.subjectService.deleteSubject(id);
      return res.status(204).send();
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "SUBJECT_NOT_FOUND") {
          return res.status(404).json({ message: "Subject not found" });
        }

        if (error.message === "SUBJECT_HAS_DEPENDENCIES") {
          return res.status(409).json({
            message:
              "Cannot delete subject because there are class-subject relations linked to it.",
          });
        }
      }

      console.error("delete subject error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
