import { drizzle } from "drizzle-orm/postgres-js";
import { eq, count, sql } from "drizzle-orm";
import { programs, classes, students } from "@/app/db/schema";

export interface ProgramDashboardData {
  id: string;
  name: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  studentCount: number;
  classCount: number;
}

export async function getProgramsDashboard(): Promise<ProgramDashboardData[]> {
  const db = drizzle(process.env.DATABASE_URL!);

  // Get all programs
  const programsData = await db
    .select({
      id: programs.id,
      name: programs.name,
      location: programs.location,
      startDate: programs.startDate,
      endDate: programs.endDate,
      description: programs.description,
      createdAt: programs.createdAt,
      updatedAt: programs.updatedAt,
    })
    .from(programs)
    .orderBy(programs.createdAt);

  // Get student counts for each program
  const studentCounts = await db
    .select({
      programId: students.programId,
      count: count(),
    })
    .from(students)
    .where(sql`${students.programId} IS NOT NULL`)
    .groupBy(students.programId);

  // Get class counts for each program
  const classCounts = await db
    .select({
      programId: classes.id,
      count: count(),
    })
    .from(classes)
    .where(sql`${classes.id} IS NOT NULL`)
    .groupBy(classes.id);

  // Create maps for quick lookups
  const studentCountMap = new Map(
    studentCounts.map((s) => [s.programId, s.count]),
  );

  // For classes, we need to think about how classes relate to programs.
  // Currently classes don't have programId, so maybe classes are global.
  // For now, let's count all classes (since classes are not program-specific in schema)

  const totalClassesResult = await db.select({ count: count() }).from(classes);
  const totalClasses = totalClassesResult[0]?.count || 0;

  return programsData.map((program) => ({
    id: program.id,
    name: program.name,
    location: program.location,
    startDate: program.startDate,
    endDate: program.endDate,
    description: program.description,
    status: "planning", // Default status until column is added
    createdAt: program.createdAt,
    updatedAt: program.updatedAt,
    studentCount: studentCountMap.get(program.id) || 0,
    classCount: totalClasses, // For now, all classes are available for all programs
  }));
}

export async function createProgram(programData: {
  name: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .insert(programs)
    .values({
      name: programData.name,
      location: programData.location || null,
      startDate: programData.startDate || null,
      endDate: programData.endDate || null,
      description: programData.description || null,
    })
    .returning();
  return result[0];
}

export async function createClass(classData: {
  name: string;
  gradeLevel?: string;
  description?: string;
}) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .insert(classes)
    .values({
      name: classData.name,
      gradeLevel: classData.gradeLevel || null,
      description: classData.description || null,
    })
    .returning();
  return result[0];
}

export async function updateProgram(
  id: string,
  programData: {
    name?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  },
) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .update(programs)
    .set({
      name: programData.name,
      location: programData.location,
      startDate: programData.startDate,
      endDate: programData.endDate,
      description: programData.description,
    })
    .where(eq(programs.id, id))
    .returning();
  return result[0];
}
