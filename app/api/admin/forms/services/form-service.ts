import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { forms } from "@/app/db/schema";
import { FormData } from "@/types/form";

export async function createFormRecord(
  userId: string,
  formType: string,
  formData: FormData
) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .insert(forms)
    .values({
      adminId: userId,
      formType,
      formData,
    })
    .returning();
  return result[0];
}

export async function getAdminForms(userId: string) {
  const db = drizzle(process.env.DATABASE_URL!);
  return db.select().from(forms).where(eq(forms.adminId, userId));
}
