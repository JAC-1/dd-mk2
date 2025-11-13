import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import { createClass } from "../programs/services";

export async function POST(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const body = await request.json();
    const { name, gradeLevel, description } = body;

    if (!name) {
      return createErrorResponse("Class name is required", 400);
    }

    const newClass = await createClass({
      name,
      gradeLevel,
      description,
    });

    return createSuccessResponse({ class: newClass }, 201);
  } catch (error) {
    console.error("Error creating class:", error);
    return createErrorResponse("Failed to create class", 500);
  }
}

