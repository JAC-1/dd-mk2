import { drizzle } from "drizzle-orm/postgres-js";
import { eq, count } from "drizzle-orm";
import {
  students,
  programs,
  classes,
  documents,
  forms,
  formSubmissions,
} from "@/app/db/schema";

export interface CreateStudentRequest {
  firstName: string;
  lastName: string;
  email?: string;
  programId?: string;
  classId?: string;
}

export async function createStudent(studentData: CreateStudentRequest) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .insert(students)
    .values({
      firstName: studentData.firstName,
      lastName: studentData.lastName,
      email: studentData.email || null,
      programId: studentData.programId || null,
      classId: studentData.classId || null,
    })
    .returning();
  return result[0];
}

export interface StudentDashboardData {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  enrolledAt: string;
  program?: {
    id: string;
    name: string;
  };
  class?: {
    id: string;
    name: string;
  };
  documentsCount: number;
  formsCompleted: number;
  totalForms: number;
}

export async function getStudentsDashboard(): Promise<StudentDashboardData[]> {
  const db = drizzle(process.env.DATABASE_URL!);

  // Get all students with their program and class info
  const studentsData = await db
    .select({
      id: students.id,
      firstName: students.firstName,
      lastName: students.lastName,
      email: students.email,
      enrolledAt: students.enrolledAt,
      createdAt: students.createdAt,
      programId: students.programId,
      classId: students.classId,
      programName: programs.name,
      className: classes.name,
    })
    .from(students)
    .leftJoin(programs, eq(students.programId, programs.id))
    .leftJoin(classes, eq(students.classId, classes.id))
    .orderBy(students.createdAt);

  // Get document counts for each student
  const documentCounts = await db
    .select({
      studentId: documents.studentId,
      count: count(),
    })
    .from(documents)
    .groupBy(documents.studentId);

  // Get form submission counts for each student
  const formSubmissionCounts = await db
    .select({
      studentId: formSubmissions.studentId,
      count: count(),
    })
    .from(formSubmissions)
    .groupBy(formSubmissions.studentId);

  // Get total forms count
  const totalFormsResult = await db.select({ count: count() }).from(forms);

  const totalForms = totalFormsResult[0]?.count || 0;

  // Create a map for quick lookups
  const documentCountMap = new Map(
    documentCounts.map((d) => [d.studentId, d.count]),
  );
  const formSubmissionCountMap = new Map(
    formSubmissionCounts.map((f) => [f.studentId, f.count]),
  );

  return studentsData.map((student) => ({
    id: student.id,
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    enrolledAt: student.enrolledAt || student.createdAt,
    program: student.programId
      ? {
          id: student.programId,
          name: student.programName || "Unknown Program",
        }
      : undefined,
    class: student.classId
      ? {
          id: student.classId,
          name: student.className || "Unknown Class",
        }
      : undefined,
    documentsCount: documentCountMap.get(student.id) || 0,
    formsCompleted: formSubmissionCountMap.get(student.id) || 0,
    totalForms,
  }));
}
