import { drizzle } from "drizzle-orm/postgres-js";
import { classes, programs } from "@/app/db/schema";

export async function getClassesList() {
  const db = drizzle(process.env.DATABASE_URL!);
  return db
    .select({ id: classes.id, name: classes.name })
    .from(classes)
    .orderBy(classes.name);
}

export async function getProgramsList() {
  const db = drizzle(process.env.DATABASE_URL!);
  return db
    .select({ id: programs.id, name: programs.name })
    .from(programs)
    .orderBy(programs.name);
}
