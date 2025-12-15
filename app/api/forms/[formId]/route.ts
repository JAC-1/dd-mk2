import {
  createErrorResponse,
  createSuccessResponse,
} from "@/app/api/services/response-helpers";
import { requireUserSession } from "@/lib/auth/require-user";
import { checkFormAccess, getFormById } from "../services/form-service";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    // Require student or parent authentication
    const user = await requireUserSession(["student", "parent"]);

    if (!user?.email) {
      return createErrorResponse("User email not found", 401);
    }

    const { formId } = await params;

    if (!formId) {
      return createErrorResponse("Form ID is required", 400);
    }

    // Check if user has access to this form
    const accessCheck = await checkFormAccess(user.email, formId);

    if (!accessCheck.hasAccess) {
      return createErrorResponse("Form not found or access denied", 404);
    }

    if (accessCheck.alreadySubmitted) {
      return createErrorResponse("You have already submitted this form", 403);
    }

    // Get the form data
    const form = await getFormById(formId);

    if (!form) {
      return createErrorResponse("Form not found", 404);
    }

    return createSuccessResponse({ form });
  } catch (error) {
    console.error("Error fetching form:", error);
    return createErrorResponse("Failed to fetch form", 500);
  }
}
