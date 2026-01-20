import { db } from "@/app/db";
import {
    classes,
    documents,
    forms,
    formSubmissions,
    programs,
    students,
    userRoles,
} from "@/app/db/schema";
import { provisionStudentAuthUser } from "@/lib/auth/provision-student";
import { count, eq, sql } from "drizzle-orm";

export interface CreateStudentRequest {
    firstName: string;
    lastName: string;
    email?: string;
    programId?: string;
    classId?: string;
}

export async function createStudent(studentData: CreateStudentRequest) {
    const email = studentData.email?.trim() || undefined;

    // If an email is provided, provision/ensure a Supabase Auth identity exists.
    const provisioned = email
        ? await provisionStudentAuthUser({
              email,
              firstName: studentData.firstName,
              lastName: studentData.lastName,
          })
        : null;

    return db.transaction(async (tx) => {
        const result = await tx
            .insert(students)
            .values({
                studentId: provisioned?.userId || null,
                firstName: studentData.firstName,
                lastName: studentData.lastName,
                email: email || null,
                programId: studentData.programId || null,
                classId: studentData.classId || null,
            })
            .returning();

        const student = result[0];

        if (provisioned?.userId) {
            await tx
                .insert(userRoles)
                .values({
                    userId: provisioned.userId,
                    role: "student",
                })
                .onConflictDoNothing();
        }

        return student;
    });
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
    documentsCompleted: number;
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
            documentsCompleted: sql<number>`CAST(COUNT(DISTINCT CASE WHEN ${documents.status} = 'approved' THEN ${documents.id} END) AS INTEGER)`,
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
        documentsCompleted: student.documentsCompleted,
        formsCompleted: student.formsCompleted,
        totalForms,
    }));
}
