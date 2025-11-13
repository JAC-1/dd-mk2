import { authenticateUser } from "@/app/api/services/auth-service";
import {
  createErrorResponse,
  createSuccessResponse,
} from "@/app/api/services/response-helpers";
import { isAdmin } from "@/app/api/services/auth-guard";
import { getProgramsDashboard, createProgram, updateProgram } from "./services";

export async function GET() {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const programs = await getProgramsDashboard();
    return createSuccessResponse({ programs });
  } catch (error) {
    console.error("Error fetching programs:", error);
    return createErrorResponse("Failed to fetch programs", 500);
  }
}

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
    const { name, location, startDate, endDate, description } = body;

    if (!name) {
      return createErrorResponse("Program name is required", 400);
    }

    const newProgram = await createProgram({
      name,
      location,
      startDate,
      endDate,
      description,
    });

    return createSuccessResponse({ program: newProgram }, 201);
  } catch (error) {
    console.error("Error creating program:", error);
    return createErrorResponse("Failed to create program", 500);
  }
}
export async function PUT(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return createErrorResponse("Program ID is required", 400);
    }

    const body = await request.json();
    const { name, location, startDate, endDate, description } = body;

    const updatedProgram = await updateProgram(id, {
      name,
      location,
      startDate,
      endDate,
      description,
    });

    if (!updatedProgram) {
      return createErrorResponse("Program not found", 404);
    }

    return createSuccessResponse({ program: updatedProgram });
  } catch (error) {
    console.error("Error updating program:", error);
    return createErrorResponse("Failed to update program", 500);
  }
}
