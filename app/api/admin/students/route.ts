import { isAdmin } from "@/app/api/services/auth-guard";
import { authenticateUser } from "@/app/api/services/auth-service";
import {
  createErrorResponse,
  createSuccessResponse,
} from "@/app/api/services/response-helpers";
import {
  createStudent,
  CreateStudentRequest,
  getStudentsDashboard,
} from "./services";

function validateCreateStudentRequest(data: unknown): string | null {
  if (!data || typeof data !== "object") {
    return "Request body must be a valid object";
  }

  const { firstName, lastName, email } = data as Record<string, unknown>;

  if (!firstName || typeof firstName !== "string" || firstName.trim() === "") {
    return "firstName is required and must be a non-empty string";
  }

  if (!lastName || typeof lastName !== "string" || lastName.trim() === "") {
    return "lastName is required and must be a non-empty string";
  }

  if (email !== undefined && email !== null) {
    if (typeof email !== "string") {
      return "email must be a string";
    }
    if (email.trim() === "") {
      return "email must be a non-empty string";
    }
  }

  return null;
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
    const validationError = validateCreateStudentRequest(body);
    if (validationError) {
      return createErrorResponse(validationError, 400);
    }

    const studentData: CreateStudentRequest = {
      firstName: (body as Record<string, unknown>).firstName as string,
      lastName: (body as Record<string, unknown>).lastName as string,
      email: (body as Record<string, unknown>).email as string | undefined,
      programId: (body as Record<string, unknown>).programId as
        | string
        | undefined,
      classId: (body as Record<string, unknown>).classId as string | undefined,
    };

    const newStudent = await createStudent(studentData);

    return createSuccessResponse(
      {
        success: true,
        student: newStudent,
      },
      201,
    );
  } catch (error) {
    console.error("Error creating student:", error);
    return createErrorResponse(
      error instanceof Error ? error.message : "Failed to create student",
      500,
    );
  }
}

export async function GET() {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    if (!isAdmin(auth.userRole)) {
      return createErrorResponse("Forbidden", 403);
    }

    const students = await getStudentsDashboard();

    return createSuccessResponse({ students });
  } catch (error) {
    console.error("Error fetching students:", error);
    return createErrorResponse("Failed to fetch students", 500);
  }
}
