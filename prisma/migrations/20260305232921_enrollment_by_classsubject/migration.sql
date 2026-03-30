ALTER TABLE "StudentEnrollment" DROP CONSTRAINT "StudentEnrollment_classId_fkey";

DROP INDEX "StudentEnrollment_studentId_classId_key";

ALTER TABLE "StudentEnrollment" DROP COLUMN "classId",
ADD COLUMN     "classSubjectId" INTEGER NOT NULL;

CREATE UNIQUE INDEX "StudentEnrollment_studentId_classSubjectId_key" ON "StudentEnrollment"("studentId", "classSubjectId");

ALTER TABLE "StudentEnrollment" ADD CONSTRAINT "StudentEnrollment_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES "ClassSubject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
