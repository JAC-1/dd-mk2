import { db } from "@/app/db";
import { formSubmissions, forms, students } from "@/app/db/schema";
import { FormData } from "@/types/form";
import { and, eq } from "drizzle-orm";

export interface FormWithData {
  id: string;
  formType: string;
  formData: FormData;
  createdAt: string;
}

export async function submitForm(
  studentEmail: string,
  formId: string,
  responses: Record<string, any>,
  isEncrypted: boolean = false
) {
  // Find the student record by email (assuming the authenticated user email matches student email)
  const student = await db
    .select()
    .from(students)
    .where(eq(students.email, studentEmail))
    .limit(1);

  if (student.length === 0) {
    throw new Error("Student not found. Please ensure your email is registered as a student.");
  }

  // Check if the form exists
  const form = await db
    .select()
    .from(forms)
    .where(eq(forms.id, formId))
    .limit(1);

  if (form.length === 0) {
    throw new Error("Form not found");
  }

  // Check if student already submitted this form
  const existingSubmission = await db
    .select()
    .from(formSubmissions)
    .where(
      and(
        eq(formSubmissions.formId, formId),
        eq(formSubmissions.studentId, student[0].id)
      )
    )
    .limit(1);

  if (existingSubmission.length > 0) {
    throw new Error("You have already submitted this form");
  }

  // Create the form submission
  const result = await db
    .insert(formSubmissions)
    .values({
      formId,
      studentId: student[0].id,
      formData: responses,
      encryptionKeyId: isEncrypted ? "system-v1" : null,
      encryptedMetadata: isEncrypted ? { isEncrypted: true } : null,
    })
    .returning();

  return result[0];
}

export async function getAvailableForms(userEmail: string) {
  // Find the student record by email
  const student = await db
    .select()
    .from(students)
    .where(eq(students.email, userEmail))
    .limit(1);

  if (student.length === 0) {
    return [];
  }

  // Get all forms
  const allForms = await db
    .select({
      id: forms.id,
      formType: forms.formType,
      formData: forms.formData,
      createdAt: forms.createdAt,
    })
    .from(forms);

  // Get submissions for this student
  const submissions = await db
    .select({ formId: formSubmissions.formId })
    .from(formSubmissions)
    .where(eq(formSubmissions.studentId, student[0].id));

  // Create a set of submitted form IDs
  const submittedFormIds = new Set(submissions.map(s => s.formId));

  // Filter out forms that have already been submitted
  return allForms.filter(form => !submittedFormIds.has(form.id));
}

export async function getFormById(formId: string): Promise<FormWithData | null> {
  const result = await db
    .select({
      id: forms.id,
      formType: forms.formType,
      formData: forms.formData,
      createdAt: forms.createdAt,
    })
    .from(forms)
    .where(eq(forms.id, formId))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  return result[0] as FormWithData;
}

export async function checkFormAccess(
  userEmail: string,
  formId: string
): Promise<{ hasAccess: boolean; alreadySubmitted: boolean }> {
  // Find the student record by email
  const student = await db
    .select()
    .from(students)
    .where(eq(students.email, userEmail))
    .limit(1);

  if (student.length === 0) {
    return { hasAccess: false, alreadySubmitted: false };
  }

  // Check if the form exists
  const form = await db
    .select()
    .from(forms)
    .where(eq(forms.id, formId))
    .limit(1);

  if (form.length === 0) {
    return { hasAccess: false, alreadySubmitted: false };
  }

  // Check if student already submitted this form
  const existingSubmission = await db
    .select()
    .from(formSubmissions)
    .where(
      and(
        eq(formSubmissions.formId, formId),
        eq(formSubmissions.studentId, student[0].id)
      )
    )
    .limit(1);

  return {
    hasAccess: true,
    alreadySubmitted: existingSubmission.length > 0,
  };
}
