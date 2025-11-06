import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import { createFormRecord, getAdminForms } from "./services/form-service";
import { CreateFormRequest } from "@/types/form";

export async function POST(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const { formType, formData }: CreateFormRequest = await request.json();
    const validationError = validateCreateFormRequest(formType, formData.title);
    if (validationError) {
      return createErrorResponse(validationError, 400);
    }

    const newForm = await createFormRecord(auth.userId, formType, formData);

    return createSuccessResponse(
      {
        success: true,
        form: newForm,
      },
      201
    );
  } catch (error) {
    console.error("Error creating form:", error);
    return createErrorResponse("Failed to create form", 500);
  }
}

export async function GET(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const userForms = await getAdminForms(auth.userId);

    return createSuccessResponse({ forms: userForms });
  } catch (error) {
    console.error("Error fetching forms:", error);
    return createErrorResponse("Failed to fetch forms", 500);
  }
}

function validateCreateFormRequest(formType: string, title: string) {
  if (!formType || !title) {
    return "Form type and title are required";
  }
  return null;
}
