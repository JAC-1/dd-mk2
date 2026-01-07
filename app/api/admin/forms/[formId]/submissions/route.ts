import { NextRequest } from "next/server";
import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import { getFormSubmissions } from "../../services/form-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ formId: string }> }
) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden - Admin access required", 403);
    }

    const { formId } = await params;
    const submissions = await getFormSubmissions(auth.userId, formId);

    return createSuccessResponse({ submissions });
  } catch (error) {
    console.error("Error fetching form submissions:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch submissions";
    return createErrorResponse(message, 500);
  }
}
