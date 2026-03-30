import { Router } from "express";
import { AttendanceController } from "./attendance.controller";

const router = Router();
const attendanceController = new AttendanceController();

router.get("/", (req, res) => attendanceController.getAll(req, res));

router.get("/filters/pending", (req, res) =>
  attendanceController.getPending(req, res),
);

router.get("/filters/by-student/:studentId", (req, res) =>
  attendanceController.getByStudent(req, res),
);

router.get("/filters/by-lesson/:lessonId", (req, res) =>
  attendanceController.getByLesson(req, res),
);

router.get("/filters/teacher/students", (req, res) =>
  attendanceController.getTeacherStudents(req, res),
);

router.get("/filters/teacher/lessons", (req, res) =>
  attendanceController.getTeacherLessons(req, res),
);

router.get("/filters/teacher/attendances", (req, res) =>
  attendanceController.getTeacherAttendances(req, res),
);

router.get("/filters/teacher/attendances/:lessonId", (req, res) =>
  attendanceController.getTeacherLessonAttendances(req, res),
);

router.get("/:id", (req, res) => attendanceController.getById(req, res));
router.post("/", (req, res) => attendanceController.create(req, res));
router.put("/:id", (req, res) => attendanceController.update(req, res));
router.delete("/:id", (req, res) => attendanceController.delete(req, res));

export default router;
