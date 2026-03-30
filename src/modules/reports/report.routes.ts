import { Router } from "express";
import { ReportController } from "./report.controller";

const router = Router();
const reportController = new ReportController();

router.get("/student/:studentId/attendance-summary", (req, res) =>
  reportController.getStudentAttendanceSummary(req, res)
);

router.get("/student/:studentId/attendance-timeseries", (req, res) =>
  reportController.getStudentAttendanceTimeSeries(req, res)
);

router.get("/class/:classId/attendance-summary", (req, res) =>
  reportController.getClassAttendanceSummary(req, res)
);

router.get("/teacher/:teacherId/attendance-summary", (req, res) =>
  reportController.getTeacherAttendanceSummary(req, res)
);

router.get("/teacher/:teacherId/attendance-timeseries", (req, res) =>
  reportController.getTeacherAttendanceTimeSeries(req, res)
);

router.get("/teacher/:teacherId/top-absent-students", (req, res) =>
  reportController.getTeacherTopAbsentStudents(req, res)
);

router.get("/admin/overview", (req, res) =>
  reportController.getAdminOverview(req, res)
);

router.get("/admin/courses/attendance-summary", (req, res) =>
  reportController.getAdminCourseAttendanceSummary(req, res)
);

router.get("/admin/classes/lowest-attendance", (req, res) =>
  reportController.getAdminLowestAttendanceClasses(req, res)
);

export default router;
