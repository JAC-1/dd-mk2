import { and, eq } from "drizzle-orm";
import { db } from "@/app/db";
import { forms, admin } from "@/app/db/schema";
import { FormData } from "@/types/form";

export async function createFormRecord(
  userId: string,
  email: string,
  formType: string,
  formData: FormData
) {
  // Ensure admin exists
  await db
    .insert(admin)
    .values({
      id: userId,
      email,
    })
    .onConflictDoNothing();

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
  return db.select().from(forms).where(eq(forms.adminId, userId));
}

export async function deleteFormRecord(userId: string, formId: string) {
  const [deleted] = await db
    .delete(forms)
    .where(and(eq(forms.id, formId), eq(forms.adminId, userId)))
    .returning();

  return deleted;
}

export async function updateFormRecord(
  userId: string,
  formId: string,
  formType: string,
  formData: FormData
) {
  const [updated] = await db
    .update(forms)
    .set({
      formType,
      formData,
    })
    .where(and(eq(forms.id, formId), eq(forms.adminId, userId)))
    .returning();

  return updated;
}
