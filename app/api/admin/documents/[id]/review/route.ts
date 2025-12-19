import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { authenticateUser } from "@/app/api/services/auth-service";
import { isAdmin } from "@/app/api/services/auth-guard";
import { updateDocumentStatus } from "@/app/api/admin/documents/services";

type ReviewAction = "approve" | "decline";

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { id } = await params;
        const auth = await authenticateUser();

        if ("error" in auth) {
            return createErrorResponse("Unauthorized", 401);
        }

        if (!isAdmin(auth.userRole)) {
            return createErrorResponse("Forbidden", 403);
        }

        const { action, reason } = await request.json().catch(() => ({}));

        if (action !== "approve" && action !== "decline") {
            return createErrorResponse("Invalid action", 400);
        }

        const reviewAction: ReviewAction = action;

        await updateDocumentStatus(
            id,
            reviewAction === "approve" ? "approved" : "declined",
            reviewAction === "decline" ? reason : null,
        );

        return createSuccessResponse({ success: true });
    } catch (error) {
        console.error("Error reviewing document:", error);

        if (error instanceof Error) {
            if (error.message === "Document not found") {
                return createErrorResponse("Document not found", 404);
            }

            if (error.message === "Decline reason is required") {
                return createErrorResponse("Decline reason is required", 400);
            }
        }

        return createErrorResponse("Failed to review document", 500);
    }
}
