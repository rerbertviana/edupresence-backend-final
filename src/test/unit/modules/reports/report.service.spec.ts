import { AttendanceStatus } from "@prisma/client";
import { ReportService } from "../../../../modules/reports/report.service";

describe("ReportService", () => {
  const reportRepositoryMock = {
    getAttendancesByStudent: jest.fn(),
    getAttendancesByClass: jest.fn(),
    getAttendancesByTeacher: jest.fn(),
    getAttendancesForAdmin: jest.fn(),
  };

  let service: ReportService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ReportService(reportRepositoryMock as any);
  });

  describe("getStudentAttendanceSummary", () => {
    it("should throw INVALID_STUDENT_ID when studentId is invalid", async () => {
      await expect(service.getStudentAttendanceSummary(0)).rejects.toThrow(
        "INVALID_STUDENT_ID",
      );
    });

    it("should throw INVALID_DATE when date is invalid", async () => {
      await expect(
        service.getStudentAttendanceSummary(1, "invalid-date"),
      ).rejects.toThrow("INVALID_DATE");
    });

    it("should aggregate attendances by class", async () => {
      reportRepositoryMock.getAttendancesByStudent.mockResolvedValue([
        {
          status: AttendanceStatus.PRESENT,
          student: { course: { name: "SI" } },
          lesson: {
            date: new Date("2026-01-10"),
            classSubject: {
              class: {
                id: 10,
                semester: "2025.1",
                shift: "MORNING",
                course: { name: "SI" },
              },
            },
          },
        },
        {
          status: AttendanceStatus.ABSENT,
          student: { course: { name: "SI" } },
          lesson: {
            date: new Date("2026-01-11"),
            classSubject: {
              class: {
                id: 10,
                semester: "2025.1",
                shift: "MORNING",
                course: { name: "SI" },
              },
            },
          },
        },
      ]);

      const result = await service.getStudentAttendanceSummary(1);

      expect(result).toEqual([
        {
          classId: 10,
          className: "2025.1 • Manhã",
          courseName: "SI",
          totalRecords: 2,
          present: 1,
          absent: 1,
          justified: 0,
          pending: 0,
          attendanceRate: 0.5,
        },
      ]);
    });
  });

  describe("getStudentAttendanceTimeSeries", () => {
    it("should aggregate attendances by day", async () => {
      reportRepositoryMock.getAttendancesByStudent.mockResolvedValue([
        {
          status: AttendanceStatus.PRESENT,
          lesson: { date: new Date("2026-01-10T12:00:00.000Z") },
        },
        {
          status: AttendanceStatus.ABSENT,
          lesson: { date: new Date("2026-01-10T15:00:00.000Z") },
        },
        {
          status: AttendanceStatus.JUSTIFIED,
          lesson: { date: new Date("2026-01-11T12:00:00.000Z") },
        },
      ]);

      const result = await service.getStudentAttendanceTimeSeries(1);

      expect(result).toEqual([
        {
          date: "2026-01-10",
          present: 1,
          absent: 1,
          justified: 0,
          pending: 0,
        },
        {
          date: "2026-01-11",
          present: 0,
          absent: 0,
          justified: 1,
          pending: 0,
        },
      ]);
    });
  });

  describe("getClassAttendanceSummary", () => {
    it("should throw INVALID_CLASS_ID when classId is invalid", async () => {
      await expect(service.getClassAttendanceSummary(0)).rejects.toThrow(
        "INVALID_CLASS_ID",
      );
    });

    it("should aggregate attendances by student", async () => {
      reportRepositoryMock.getAttendancesByClass.mockResolvedValue([
        {
          status: AttendanceStatus.PRESENT,
          student: {
            id: 1,
            user: { fullName: "Rebert" },
            course: { name: "SI" },
          },
        },
        {
          status: AttendanceStatus.ABSENT,
          student: {
            id: 1,
            user: { fullName: "Rebert" },
            course: { name: "SI" },
          },
        },
      ]);

      const result = await service.getClassAttendanceSummary(1);

      expect(result).toEqual([
        {
          studentId: 1,
          studentName: "Rebert",
          courseName: "SI",
          totalRecords: 2,
          present: 1,
          absent: 1,
          justified: 0,
          pending: 0,
          attendanceRate: 0.5,
        },
      ]);
    });
  });

  describe("getTeacherAttendanceSummary", () => {
    it("should throw INVALID_TEACHER_ID when teacherId is invalid", async () => {
      await expect(service.getTeacherAttendanceSummary(0)).rejects.toThrow(
        "INVALID_TEACHER_ID",
      );
    });

    it("should aggregate attendances by class-subject", async () => {
      reportRepositoryMock.getAttendancesByTeacher.mockResolvedValue([
        {
          status: AttendanceStatus.PRESENT,
          lesson: {
            classSubject: {
              id: 11,
              subject: { name: "Algoritmos" },
              class: {
                id: 5,
                semester: "2025.1",
                shift: "AFTERNOON",
                course: { name: "SI" },
              },
            },
          },
        },
        {
          status: AttendanceStatus.ABSENT,
          lesson: {
            classSubject: {
              id: 11,
              subject: { name: "Algoritmos" },
              class: {
                id: 5,
                semester: "2025.1",
                shift: "AFTERNOON",
                course: { name: "SI" },
              },
            },
          },
        },
      ]);

      const result = await service.getTeacherAttendanceSummary(2);

      expect(result).toEqual([
        {
          classSubjectId: 11,
          classId: 5,
          className: "2025.1 • Tarde",
          subjectName: "Algoritmos",
          courseName: "SI",
          totalRecords: 2,
          present: 1,
          absent: 1,
          justified: 0,
          pending: 0,
          attendanceRate: 0.5,
        },
      ]);
    });
  });

  describe("getTeacherAttendanceTimeSeries", () => {
    it("should aggregate teacher attendances by date", async () => {
      reportRepositoryMock.getAttendancesByTeacher.mockResolvedValue([
        {
          status: AttendanceStatus.PRESENT,
          lesson: { date: new Date("2026-01-10T12:00:00.000Z") },
        },
        {
          status: AttendanceStatus.PENDING,
          lesson: { date: new Date("2026-01-10T14:00:00.000Z") },
        },
      ]);

      const result = await service.getTeacherAttendanceTimeSeries(2);

      expect(result).toEqual([
        {
          date: "2026-01-10",
          present: 1,
          absent: 0,
          justified: 0,
          pending: 1,
        },
      ]);
    });
  });

  describe("getTeacherTopAbsentStudents", () => {
    it("should rank students by absences", async () => {
      reportRepositoryMock.getAttendancesByTeacher.mockResolvedValue([
        {
          status: AttendanceStatus.ABSENT,
          student: { id: 1, user: { fullName: "Aluno 1" } },
          lesson: { classSubject: { id: 10, classId: 5 } },
        },
        {
          status: AttendanceStatus.ABSENT,
          student: { id: 1, user: { fullName: "Aluno 1" } },
          lesson: { classSubject: { id: 10, classId: 5 } },
        },
        {
          status: AttendanceStatus.PRESENT,
          student: { id: 2, user: { fullName: "Aluno 2" } },
          lesson: { classSubject: { id: 10, classId: 5 } },
        },
      ]);

      const result = await service.getTeacherTopAbsentStudents(1);

      expect(result).toEqual([
        {
          studentId: 1,
          studentName: "Aluno 1",
          absent: 2,
          present: 0,
          justified: 0,
          pending: 0,
          total: 2,
        },
        {
          studentId: 2,
          studentName: "Aluno 2",
          absent: 0,
          present: 1,
          justified: 0,
          pending: 0,
          total: 1,
        },
      ]);
    });

    it("should apply class filters and limit", async () => {
      reportRepositoryMock.getAttendancesByTeacher.mockResolvedValue([
        {
          status: AttendanceStatus.ABSENT,
          student: { id: 1, user: { fullName: "Aluno 1" } },
          lesson: { classSubject: { id: 10, classId: 5 } },
        },
        {
          status: AttendanceStatus.ABSENT,
          student: { id: 2, user: { fullName: "Aluno 2" } },
          lesson: { classSubject: { id: 11, classId: 6 } },
        },
      ]);

      const result = await service.getTeacherTopAbsentStudents(
        1,
        undefined,
        undefined,
        true,
        1,
        5,
        10,
      );

      expect(result).toEqual([
        {
          studentId: 1,
          studentName: "Aluno 1",
          absent: 1,
          present: 0,
          justified: 0,
          pending: 0,
          total: 1,
        },
      ]);
    });
  });

  describe("getAdminOverview", () => {
    it("should return global summary", async () => {
      reportRepositoryMock.getAttendancesForAdmin.mockResolvedValue([
        { status: AttendanceStatus.PRESENT },
        { status: AttendanceStatus.ABSENT },
        { status: AttendanceStatus.JUSTIFIED },
        { status: AttendanceStatus.PENDING },
      ]);

      const result = await service.getAdminOverview();

      expect(result).toEqual({
        totalRecords: 4,
        present: 1,
        absent: 1,
        justified: 1,
        pending: 1,
        attendanceRate: 1 / 3,
      });
    });
  });

  describe("getAdminCourseAttendanceSummary", () => {
    it("should aggregate attendances by course", async () => {
      reportRepositoryMock.getAttendancesForAdmin.mockResolvedValue([
        {
          status: AttendanceStatus.PRESENT,
          lesson: {
            classSubject: {
              class: {
                course: { id: 1, name: "SI" },
              },
            },
          },
          student: null,
        },
        {
          status: AttendanceStatus.ABSENT,
          lesson: {
            classSubject: {
              class: {
                course: { id: 1, name: "SI" },
              },
            },
          },
          student: null,
        },
      ]);

      const result = await service.getAdminCourseAttendanceSummary();

      expect(result).toEqual([
        {
          courseId: 1,
          courseName: "SI",
          totalRecords: 2,
          present: 1,
          absent: 1,
          justified: 0,
          pending: 0,
          attendanceRate: 0.5,
        },
      ]);
    });
  });

  describe("getAdminLowestAttendanceClasses", () => {
    it("should rank class-subjects by lowest attendance rate", async () => {
      reportRepositoryMock.getAttendancesForAdmin.mockResolvedValue([
        {
          status: AttendanceStatus.ABSENT,
          lesson: {
            classSubject: {
              id: 10,
              subject: { name: "BD" },
              class: {
                id: 1,
                semester: "2025.1",
                shift: "NIGHT",
                course: { name: "SI" },
              },
            },
          },
        },
        {
          status: AttendanceStatus.PRESENT,
          lesson: {
            classSubject: {
              id: 11,
              subject: { name: "Algoritmos" },
              class: {
                id: 1,
                semester: "2025.1",
                shift: "MORNING",
                course: { name: "SI" },
              },
            },
          },
        },
      ]);

      const result = await service.getAdminLowestAttendanceClasses(
        undefined,
        undefined,
        true,
        1,
      );

      expect(result).toEqual([
        {
          classSubjectId: 10,
          classId: 1,
          className: "2025.1 • Noite",
          subjectName: "BD",
          courseName: "SI",
          totalRecords: 1,
          present: 0,
          absent: 1,
          justified: 0,
          pending: 0,
          attendanceRate: 0,
        },
      ]);
    });
  });
});
