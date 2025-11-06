import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import { getProgramsList } from "../services";

export async function GET() {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const programsList = await getProgramsList();
    return createSuccessResponse(programsList);
  } catch (error) {
    console.error("Error fetching programs:", error);
    return createErrorResponse("Failed to fetch programs", 500);
  }
}
