import { drizzle } from "drizzle-orm/postgres-js";
import { students } from "@/app/db/schema";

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
