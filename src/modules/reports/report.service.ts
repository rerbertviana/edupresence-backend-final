import { AttendanceStatus, ClassShift } from "@prisma/client";
import { ReportRepository } from "./report.repository";

type SummaryBase = {
  totalRecords: number;
  present: number;
  absent: number;
  justified: number;
  pending: number;
  attendanceRate: number;
};

type TimeSeriesPoint = {
  date: string;
  present: number;
  absent: number;
  justified: number;
  pending: number;
};

type StudentClassSummary = SummaryBase & {
  classId: number;
  className: string;
  courseName: string | null;
};

type StudentInClassSummary = SummaryBase & {
  studentId: number;
  studentName: string;
  courseName: string | null;
};

type TeacherClassSubjectSummary = SummaryBase & {
  classSubjectId: number;
  classId: number;
  className: string;
  subjectName: string | null;
  courseName: string | null;
};

type AdminOverview = SummaryBase;

type AdminCourseSummary = SummaryBase & {
  courseId: number;
  courseName: string;
};

type AdminLowestClassSubject = SummaryBase & {
  classSubjectId: number;
  classId: number;
  className: string;
  subjectName: string | null;
  courseName: string | null;
};

type TeacherTopAbsentStudent = {
  studentId: number;
  studentName: string;
  absent: number;
  present: number;
  justified: number;
  pending: number;
  total: number;
};

export class ReportService {
  constructor(private reportRepository = new ReportRepository()) {}

  private parseDateOrUndefined(value?: string): Date | undefined {
    if (!value) return undefined;
    if (isNaN(Date.parse(value))) throw new Error("INVALID_DATE");
    return new Date(value);
  }

  private toYmd(date: Date): string {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  }

  private computeAttendanceRate(
    present: number,
    absent: number,
    justified: number,
  ) {
    const denom = present + absent + justified;
    return denom > 0 ? present / denom : 0;
  }

  private newSummaryBase(): SummaryBase {
    return {
      totalRecords: 0,
      present: 0,
      absent: 0,
      justified: 0,
      pending: 0,
      attendanceRate: 0,
    };
  }

  private bump(summary: SummaryBase, status: AttendanceStatus) {
    summary.totalRecords += 1;

    switch (status) {
      case AttendanceStatus.PRESENT:
        summary.present += 1;
        break;
      case AttendanceStatus.ABSENT:
        summary.absent += 1;
        break;
      case AttendanceStatus.JUSTIFIED:
        summary.justified += 1;
        break;
      case AttendanceStatus.PENDING:
        summary.pending += 1;
        break;
    }
  }

  private shiftLabel(shift?: ClassShift) {
    if (!shift) return "";
    if (shift === "MORNING") return "Manhã";
    if (shift === "AFTERNOON") return "Tarde";
    if (shift === "NIGHT") return "Noite";
    return String(shift);
  }

  private classLabel(cls?: { semester?: string; shift?: ClassShift }) {
    const sem = cls?.semester ?? "—";
    const sh = this.shiftLabel(cls?.shift);
    return sh ? `${sem} • ${sh}` : sem;
  }

  async getStudentAttendanceSummary(
    studentId: number,
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<StudentClassSummary[]> {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesByStudent(
      studentId,
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<number, StudentClassSummary>();

    for (const att of attendances) {
      const cls = att.lesson.classSubject?.class;
      const classId = cls?.id ?? 0;
      if (!classId) continue;

      const courseName = cls?.course?.name ?? att.student?.course?.name ?? null;
      const className = this.classLabel(cls);

      if (!map.has(classId)) {
        map.set(classId, {
          classId,
          className,
          courseName,
          ...this.newSummaryBase(),
        });
      }

      const s = map.get(classId)!;
      this.bump(s, att.status);
    }

    const out = Array.from(map.values());
    for (const s of out) {
      s.attendanceRate = this.computeAttendanceRate(
        s.present,
        s.absent,
        s.justified,
      );
    }

    out.sort((a, b) => b.attendanceRate - a.attendanceRate);
    return out;
  }

  async getStudentAttendanceTimeSeries(
    studentId: number,
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<TimeSeriesPoint[]> {
    if (!studentId || isNaN(studentId) || studentId <= 0) {
      throw new Error("INVALID_STUDENT_ID");
    }

    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesByStudent(
      studentId,
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<string, TimeSeriesPoint>();

    for (const att of attendances) {
      const day = this.toYmd(att.lesson.date);

      if (!map.has(day)) {
        map.set(day, {
          date: day,
          present: 0,
          absent: 0,
          justified: 0,
          pending: 0,
        });
      }

      const p = map.get(day)!;

      switch (att.status) {
        case AttendanceStatus.PRESENT:
          p.present += 1;
          break;
        case AttendanceStatus.ABSENT:
          p.absent += 1;
          break;
        case AttendanceStatus.JUSTIFIED:
          p.justified += 1;
          break;
        case AttendanceStatus.PENDING:
          p.pending += 1;
          break;
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }

  async getClassAttendanceSummary(
    classId: number,
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<StudentInClassSummary[]> {
    if (!classId || isNaN(classId) || classId <= 0) {
      throw new Error("INVALID_CLASS_ID");
    }

    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesByClass(
      classId,
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<number, StudentInClassSummary>();

    for (const att of attendances) {
      const student = att.student;
      if (!student) continue;

      const sid = student.id;
      const studentName = student.user?.fullName ?? `Aluno ${sid}`;
      const courseName = student.course?.name ?? null;

      if (!map.has(sid)) {
        map.set(sid, {
          studentId: sid,
          studentName,
          courseName,
          ...this.newSummaryBase(),
        });
      }

      const s = map.get(sid)!;
      this.bump(s, att.status);
    }

    const out = Array.from(map.values());
    for (const s of out) {
      s.attendanceRate = this.computeAttendanceRate(
        s.present,
        s.absent,
        s.justified,
      );
    }

    out.sort((a, b) => b.attendanceRate - a.attendanceRate);
    return out;
  }

  async getTeacherAttendanceSummary(
    teacherId: number,
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<TeacherClassSubjectSummary[]> {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesByTeacher(
      teacherId,
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<number, TeacherClassSubjectSummary>();

    for (const att of attendances) {
      const classSubject = att.lesson.classSubject;
      const cls = classSubject?.class;
      const classSubjectId = classSubject?.id ?? 0;
      if (!classSubjectId) continue;

      const classId = cls?.id ?? 0;
      const courseName = cls?.course?.name ?? null;
      const className = this.classLabel(cls);
      const subjectName = classSubject?.subject?.name ?? null;

      if (!map.has(classSubjectId)) {
        map.set(classSubjectId, {
          classSubjectId,
          classId,
          className,
          subjectName,
          courseName,
          ...this.newSummaryBase(),
        });
      }

      const s = map.get(classSubjectId)!;
      this.bump(s, att.status);
    }

    const out = Array.from(map.values());
    for (const s of out) {
      s.attendanceRate = this.computeAttendanceRate(
        s.present,
        s.absent,
        s.justified,
      );
    }

    out.sort((a, b) => b.attendanceRate - a.attendanceRate);
    return out;
  }

  async getTeacherAttendanceTimeSeries(
    teacherId: number,
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<TimeSeriesPoint[]> {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesByTeacher(
      teacherId,
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<string, TimeSeriesPoint>();

    for (const att of attendances) {
      const day = this.toYmd(att.lesson.date);

      if (!map.has(day)) {
        map.set(day, {
          date: day,
          present: 0,
          absent: 0,
          justified: 0,
          pending: 0,
        });
      }

      const p = map.get(day)!;

      switch (att.status) {
        case AttendanceStatus.PRESENT:
          p.present += 1;
          break;
        case AttendanceStatus.ABSENT:
          p.absent += 1;
          break;
        case AttendanceStatus.JUSTIFIED:
          p.justified += 1;
          break;
        case AttendanceStatus.PENDING:
          p.pending += 1;
          break;
      }
    }

    return Array.from(map.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );
  }

  async getTeacherTopAbsentStudents(
    teacherId: number,
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
    limit: number = 10,
    classId?: number,
    classSubjectId?: number,
  ): Promise<TeacherTopAbsentStudent[]> {
    if (!teacherId || isNaN(teacherId) || teacherId <= 0) {
      throw new Error("INVALID_TEACHER_ID");
    }

    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesByTeacher(
      teacherId,
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<number, TeacherTopAbsentStudent>();

    for (const att of attendances) {
      const csId = att.lesson.classSubject?.id;
      const clsId = att.lesson.classSubject?.classId;

      if (classSubjectId && csId !== classSubjectId) continue;
      if (classId && clsId !== classId) continue;

      const student = att.student;
      if (!student) continue;

      const sid = student.id;
      const studentName = student.user?.fullName ?? `Aluno ${sid}`;

      if (!map.has(sid)) {
        map.set(sid, {
          studentId: sid,
          studentName,
          absent: 0,
          present: 0,
          justified: 0,
          pending: 0,
          total: 0,
        });
      }

      const s = map.get(sid)!;
      s.total += 1;

      switch (att.status) {
        case AttendanceStatus.PRESENT:
          s.present += 1;
          break;
        case AttendanceStatus.ABSENT:
          s.absent += 1;
          break;
        case AttendanceStatus.JUSTIFIED:
          s.justified += 1;
          break;
        case AttendanceStatus.PENDING:
          s.pending += 1;
          break;
      }
    }

    const out = Array.from(map.values());
    out.sort((a, b) => b.absent - a.absent);

    const safeLimit = Math.min(Math.max(Math.floor(limit || 10), 1), 50);
    return out.slice(0, safeLimit);
  }

  async getAdminOverview(
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<AdminOverview> {
    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesForAdmin(
      fromDate,
      toDate,
      onlyClosed,
    );

    const summary = this.newSummaryBase();

    for (const att of attendances) {
      this.bump(summary, att.status);
    }

    summary.attendanceRate = this.computeAttendanceRate(
      summary.present,
      summary.absent,
      summary.justified,
    );

    return summary;
  }

  async getAdminCourseAttendanceSummary(
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
  ): Promise<AdminCourseSummary[]> {
    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesForAdmin(
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<number, AdminCourseSummary>();

    for (const att of attendances) {
      const cls = att.lesson.classSubject?.class;
      const course = cls?.course ?? att.student?.course;
      if (!course) continue;

      const courseId = course.id;

      if (!map.has(courseId)) {
        map.set(courseId, {
          courseId,
          courseName: course.name,
          ...this.newSummaryBase(),
        });
      }

      const s = map.get(courseId)!;
      this.bump(s, att.status);
    }

    const out = Array.from(map.values());
    for (const s of out) {
      s.attendanceRate = this.computeAttendanceRate(
        s.present,
        s.absent,
        s.justified,
      );
    }

    out.sort((a, b) => b.attendanceRate - a.attendanceRate);
    return out;
  }

  async getAdminLowestAttendanceClasses(
    from?: string,
    to?: string,
    onlyClosed: boolean = true,
    limit: number = 5,
  ): Promise<AdminLowestClassSubject[]> {
    const fromDate = this.parseDateOrUndefined(from);
    const toDate = this.parseDateOrUndefined(to);

    const attendances = await this.reportRepository.getAttendancesForAdmin(
      fromDate,
      toDate,
      onlyClosed,
    );

    const map = new Map<number, AdminLowestClassSubject>();

    for (const att of attendances) {
      const classSubject = att.lesson.classSubject;
      const cls = classSubject?.class;
      const subject = classSubject?.subject;

      const classSubjectId = classSubject?.id ?? 0;
      if (!classSubjectId) continue;

      if (!map.has(classSubjectId)) {
        map.set(classSubjectId, {
          classSubjectId,
          classId: cls?.id ?? 0,
          className: this.classLabel(cls),
          subjectName: subject?.name ?? null,
          courseName: cls?.course?.name ?? null,
          ...this.newSummaryBase(),
        });
      }

      const s = map.get(classSubjectId)!;
      this.bump(s, att.status);
    }

    const out = Array.from(map.values());

    for (const s of out) {
      s.attendanceRate = this.computeAttendanceRate(
        s.present,
        s.absent,
        s.justified,
      );
    }

    out.sort((a, b) => {
      if (a.attendanceRate !== b.attendanceRate) {
        return a.attendanceRate - b.attendanceRate;
      }

      if (b.absent !== a.absent) {
        return b.absent - a.absent;
      }

      return b.totalRecords - a.totalRecords;
    });

    const safeLimit = Math.min(Math.max(Math.floor(limit || 5), 1), 50);
    return out.slice(0, safeLimit);
  }
}
