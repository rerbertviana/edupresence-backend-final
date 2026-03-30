CREATE UNIQUE INDEX "Class_courseId_semester_shift_key" ON "Class"("courseId", "semester", "shift");

CREATE UNIQUE INDEX "ClassSubject_classId_subjectId_teacherId_key" ON "ClassSubject"("classId", "subjectId", "teacherId");

CREATE UNIQUE INDEX "Course_name_key" ON "Course"("name");

CREATE UNIQUE INDEX "StudentDevice_studentId_deviceHash_key" ON "StudentDevice"("studentId", "deviceHash");

CREATE UNIQUE INDEX "Subject_name_key" ON "Subject"("name");

CREATE UNIQUE INDEX "Teacher_siapeCode_key" ON "Teacher"("siapeCode");
