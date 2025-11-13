import { eq, count, sql } from "drizzle-orm";
import { db } from "@/app/db";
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
  // Get total forms count once
  const totalFormsResult = await db.select({ count: count() }).from(forms);
  const totalForms = totalFormsResult[0]?.count || 0;

  // Get all students with their program, class info, and counts in a single efficient query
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
      documentsCount: sql<number>`CAST(COUNT(DISTINCT ${documents.id}) AS INTEGER)`,
      formsCompleted: sql<number>`CAST(COUNT(DISTINCT ${formSubmissions.id}) AS INTEGER)`,
    })
    .from(students)
    .leftJoin(programs, eq(students.programId, programs.id))
    .leftJoin(classes, eq(students.classId, classes.id))
    .leftJoin(documents, eq(documents.studentId, students.id))
    .leftJoin(formSubmissions, eq(formSubmissions.studentId, students.id))
    .groupBy(
      students.id,
      students.firstName,
      students.lastName,
      students.email,
      students.enrolledAt,
      students.createdAt,
      students.programId,
      students.classId,
      programs.name,
      classes.name,
    )
    .orderBy(students.createdAt);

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
    documentsCount: student.documentsCount,
    formsCompleted: student.formsCompleted,
    totalForms,
  }));
}
