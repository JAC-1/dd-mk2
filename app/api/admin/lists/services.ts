import { drizzle } from "drizzle-orm/postgres-js";
import { classes, programs } from "@/app/db/schema";

export async function getClassesList() {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .select({ id: classes.id, name: classes.name })
    .from(classes)
    .orderBy(classes.name);

  // If no classes exist, return some default ones for testing
  if (result.length === 0) {
    return [
      { id: "default-class-1", name: "Grade 1" },
      { id: "default-class-2", name: "Grade 2" },
      { id: "default-class-3", name: "Grade 3" },
    ];
  }

  return result;
}

export async function getProgramsList() {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .select({ id: programs.id, name: programs.name })
    .from(programs)
    .orderBy(programs.name);

  // If no programs exist, return some default ones for testing
  if (result.length === 0) {
    return [
      { id: "default-program-1", name: "Summer Program 2024" },
      { id: "default-program-2", name: "Fall Program 2024" },
      { id: "default-program-3", name: "Winter Program 2025" },
    ];
  }

  return result;
}
