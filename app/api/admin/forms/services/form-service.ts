import { and, eq, desc } from "drizzle-orm";
import { db } from "@/app/db";
import { forms, admin, formSubmissions, students } from "@/app/db/schema";
import { FormData } from "@/types/form";

export async function createFormRecord(
    userId: string,
    email: string,
    formType: string,
    formData: FormData,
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
    formData: FormData,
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

export async function getFormSubmissions(userId: string, formId: string) {
    // Verify form exists and belongs to admin
    const form = await db
        .select()
        .from(forms)
        .where(and(eq(forms.id, formId), eq(forms.adminId, userId)))
        .limit(1);

    if (form.length === 0) {
        throw new Error("Form not found or access denied");
    }

    // Fetch submissions with student details and form structure
    const submissions = await db
        .select({
            id: formSubmissions.id,
            submittedAt: formSubmissions.submittedAt,
            formData: formSubmissions.formData,
            student: {
                id: students.id,
                firstName: students.firstName,
                lastName: students.lastName,
                email: students.email,
            },
        })
        .from(formSubmissions)
        .leftJoin(students, eq(formSubmissions.studentId, students.id))
        .where(eq(formSubmissions.formId, formId))
        .orderBy(desc(formSubmissions.submittedAt));

    // Add the form definition to each submission so client can map field IDs to labels
    return submissions.map((submission) => ({
        ...submission,
        formDefinition: form[0].formData,
    }));
}
