import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { submitForm, getAvailableForms } from "../services/form-service";

export interface SubmitFormRequest {
  formId: string;
  studentEmail: string;
  responses: Record<string, any>;
  isEncrypted?: boolean;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const studentEmail = url.searchParams.get("studentEmail");

    if (!studentEmail) {
      return createErrorResponse("Student email is required", 400);
    }

    const forms = await getAvailableForms(studentEmail);

    return createSuccessResponse({ forms });
  } catch (error) {
    console.error("Error fetching available forms:", error);
    return createErrorResponse("Failed to fetch forms", 500);
  }
}

export async function POST(request: Request) {
  try {
    const { formId, studentEmail, responses, isEncrypted }: SubmitFormRequest = await request.json();

    if (!formId || !studentEmail) {
      return createErrorResponse("Form ID and student email are required", 400);
    }

    if (!responses || typeof responses !== "object") {
      return createErrorResponse("Responses must be a valid object", 400);
    }

    const submission = await submitForm(studentEmail, formId, responses, isEncrypted ?? false);

    return createSuccessResponse(
      {
        success: true,
        submission,
      },
      201
    );
  } catch (error) {
    console.error("Error submitting form:", error);
    return createErrorResponse("Failed to submit form", 500);
  }
}

