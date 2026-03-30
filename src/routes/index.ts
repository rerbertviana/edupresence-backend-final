import { Router } from "express";

import courseRoutes from "../modules/courses/course.routes";
import subjectRoutes from "../modules/subjects/subject.routes";
import classRoutes from "../modules/classes/class.routes";
import userRoutes from "../modules/users/user.routes";
import studentRoutes from "../modules/students/student.routes";
import teacherRoutes from "../modules/teachers/teacher.routes";
import enrollmentRoutes from "../modules/enrollments/enrollment.routes";
import classSubjectRoutes from "../modules/classSubjects/classSubject.routes";
import lessonRoutes from "../modules/lessons/lesson.routes";
import attendanceRoutes from "../modules/attendances/attendance.routes";
import reportRoutes from "../modules/reports/report.routes";
import studentDeviceRoutes from "../modules/studentDevices/studentDevice.routes";

import authRoutes from "../modules/auth/auth.routes";
import { authMiddleware } from "../middlewares/authMiddleware";
import { requireRole } from "../middlewares/roleMiddleware";

const router = Router();

router.use("/auth", authRoutes);

router.use(authMiddleware);

router.use("/users", requireRole(["ADMIN"]), userRoutes);
router.use("/courses", requireRole(["ADMIN"]), courseRoutes);
router.use("/subjects", requireRole(["ADMIN"]), subjectRoutes);
router.use("/classes", requireRole(["ADMIN"]), classRoutes);
router.use("/students", requireRole(["ADMIN"]), studentRoutes);
router.use("/teachers", requireRole(["ADMIN"]), teacherRoutes);
router.use("/enrollments", requireRole(["ADMIN", "TEACHER"]), enrollmentRoutes);
router.use("/class-subjects", classSubjectRoutes);
router.use("/lessons", requireRole(["ADMIN", "TEACHER"]), lessonRoutes);
router.use(
  "/attendances",
  requireRole(["ADMIN", "TEACHER", "STUDENT"]),
  attendanceRoutes,
);
router.use(
  "/reports",
  requireRole(["ADMIN", "TEACHER", "STUDENT"]),
  reportRoutes,
);
router.use("/student-devices", requireRole(["STUDENT"]), studentDeviceRoutes);

export default router;
