import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import { getClassesList } from "../services";

export async function GET() {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const classList = await getClassesList();
    return createSuccessResponse(classList);
  } catch (error) {
    console.error("Error fetching classes:", error);
    return createErrorResponse("Failed to fetch classes", 500);
  }
}
