import { Router } from "express";
import { LessonController } from "./lesson.controller";
import { requireRole } from "../../middlewares/roleMiddleware";

const router = Router();
const lessonController = new LessonController();

router.get("/", (req, res) => lessonController.getAll(req, res));

router.get("/filters/open", (req, res) => lessonController.getOpen(req, res));

router.get("/filters/teacher", requireRole(["TEACHER"]), (req, res) =>
  lessonController.getByTeacher(req, res)
);

router.get(
  "/filters/by-class-subject/:classSubjectId/upcoming",
  requireRole(["TEACHER", "ADMIN"]),
  (req, res) => lessonController.getUpcomingByClassSubjectId(req, res)
);

router.get(
  "/filters/:lessonId/students",
  requireRole(["TEACHER", "ADMIN"]),
  (req, res) => lessonController.getStudentsByLesson(req, res)
);

router.get(
  "/filters/by-class-subject/:classSubjectId",
  requireRole(["TEACHER", "ADMIN"]),
  (req, res) => lessonController.getByClassSubjectId(req, res)
);

router.get("/:id", (req, res) => lessonController.getById(req, res));

router.post("/", (req, res) => lessonController.create(req, res));
router.put("/:id", (req, res) => lessonController.update(req, res));
router.delete("/:id", (req, res) => lessonController.delete(req, res));

export default router;
