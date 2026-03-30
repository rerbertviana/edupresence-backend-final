import { Router } from "express";
import { ClassSubjectController } from "./classSubject.controller";
import { requireRole } from "../../middlewares/roleMiddleware";

const router = Router();
const classSubjectController = new ClassSubjectController();

router.get("/", requireRole(["ADMIN"]), (req, res) =>
  classSubjectController.getAll(req, res),
);

router.get("/filters/teacher", requireRole(["TEACHER"]), (req, res) =>
  classSubjectController.getByLoggedTeacher(req, res),
);

router.get("/:id", requireRole(["ADMIN"]), (req, res) =>
  classSubjectController.getById(req, res),
);

router.post("/", requireRole(["ADMIN"]), (req, res) =>
  classSubjectController.create(req, res),
);

router.put("/:id", requireRole(["ADMIN"]), (req, res) =>
  classSubjectController.update(req, res),
);

router.delete("/:id", requireRole(["ADMIN"]), (req, res) =>
  classSubjectController.delete(req, res),
);

export default router;
