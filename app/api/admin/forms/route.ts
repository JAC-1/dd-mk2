import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import {
  createFormRecord,
  deleteFormRecord,
  updateFormRecord,
  getAdminForms,
} from "./services/form-service";
import { CreateFormRequest } from "@/types/form";

export async function POST(request: Request) {
  try {
    console.log("Starting POST /api/admin/forms");
    console.log("Authenticating user");
    let auth;
    try {
      auth = await authenticateUser();
    } catch (authError) {
      console.error("Authentication error:", authError);
      return createErrorResponse("Unauthorized", 401);
    }
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    console.log("Parsing request body");
    let body;
    try {
      const bodyText = await request.text();
      console.log("Raw body text length:", bodyText.length);
      body = JSON.parse(bodyText);
    } catch (parseError) {
      console.error("Failed to parse JSON:", parseError);
      return createErrorResponse("Invalid JSON in request body", 400);
    }
    const { formType, formData }: CreateFormRequest = body;
    console.log("Parsed body:", { formType, formData: JSON.stringify(formData).slice(0, 100) });

    const validationError = validateCreateFormRequest(formType, formData.title);
    if (validationError) {
      return createErrorResponse(validationError, 400);
    }

    console.log("Creating form record");
    const newForm = await createFormRecord(auth.userId, auth.email, formType, formData);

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

export async function DELETE(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const { searchParams } = new URL(request.url);
    const formId = searchParams.get("id");

    if (!formId) {
      return createErrorResponse("Form id is required", 400);
    }

    const deleted = await deleteFormRecord(auth.userId, formId);
    if (!deleted) {
      return createErrorResponse("Form not found", 404);
    }

    return createSuccessResponse({ success: true });
  } catch (error) {
    console.error("Error deleting form:", error);
    return createErrorResponse("Failed to delete form", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    let body;
    try {
      body = await request.json();
    } catch (error) {
      return createErrorResponse("Invalid JSON in request body", 400);
    }

    const { id, formType, formData }: CreateFormRequest & { id?: string } = body;

    if (!id) {
      return createErrorResponse("Form id is required", 400);
    }

    const validationError = validateCreateFormRequest(formType, formData?.title);
    if (validationError) {
      return createErrorResponse(validationError, 400);
    }

    const updated = await updateFormRecord(auth.userId, id, formType, formData);
    if (!updated) {
      return createErrorResponse("Form not found", 404);
    }

    return createSuccessResponse({ success: true, form: updated });
  } catch (error) {
    console.error("Error updating form:", error);
    return createErrorResponse("Failed to update form", 500);
  }
}

function validateCreateFormRequest(formType: string, title: string) {
  if (!formType || !title) {
    return "Form type and title are required";
  }
  return null;
}
