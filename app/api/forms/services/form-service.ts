import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { admin, forms } from "@/app/db/schema";
import { FormData } from "@/types/form";

export async function getAdminByEmail(email: string) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db.select().from(admin).where(eq(admin.email, email)).limit(1);
  return result[0] || null;
}

export async function createFormRecord(
  adminId: string,
  formType: string,
  formData: FormData
) {
  const db = drizzle(process.env.DATABASE_URL!);
  const result = await db
    .insert(forms)
    .values({
      adminId,
      formType,
      formData,
    })
    .returning();
  return result[0];
}

export async function getAdminForms(adminId: string) {
  const db = drizzle(process.env.DATABASE_URL!);
  return db.select().from(forms).where(eq(forms.adminId, adminId));
}
