import { authenticateUser } from "./services/auth-service";
import { createFormRecord, getAdminByEmail, getAdminForms } from "./services/form-service";
import { createErrorResponse, createSuccessResponse, validateCreateFormRequest } from "./services/response-helpers";
import { CreateFormRequest } from "@/types/form";

export async function POST(request: Request) {
  try {
    // Authenticate user
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    // Get admin record
    const adminRecord = await getAdminByEmail(auth.email);
    if (!adminRecord) {
      return createErrorResponse("Admin profile not found", 404);
    }

    // Parse and validate request
    const { formType, formData }: CreateFormRequest = await request.json();
    const validationError = validateCreateFormRequest(formType, formData.title);
    if (validationError) {
      return createErrorResponse(validationError, 400);
    }

    // Create form
    const newForm = await createFormRecord(adminRecord.id, formType, formData);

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
    // Authenticate user
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    // Get admin record
    const adminRecord = await getAdminByEmail(auth.email);
    if (!adminRecord) {
      return createSuccessResponse({ forms: [] });
    }

    // Fetch forms
    const userForms = await getAdminForms(adminRecord.id);

    return createSuccessResponse({ forms: userForms });
  } catch (error) {
    console.error("Error fetching forms:", error);
    return createErrorResponse("Failed to fetch forms", 500);
  }
}
