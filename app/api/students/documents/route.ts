import {
    createErrorResponse,
    createSuccessResponse,
} from "@/app/api/services/response-helpers";
import { authenticateUser } from "@/app/api/services/auth-service";
import { db } from "@/app/db";
import { documents, students } from "@/app/db/schema";
import { eq, desc } from "drizzle-orm";
import {
    documentTypes,
    getDocumentTypeByTaskLabel,
} from "@/lib/document-types";

interface DocumentFile {
    id: string;
    blobPath: string;
    status: "new" | "submitted" | "approved" | "declined";
    declinedReason: string | null;
    uploadedAt: string;
    metadata: {
        originalName?: string;
        size?: number;
        mimeType?: string;
    };
}

interface DocumentTypeGroup {
    taskLabel: string;
    files: DocumentFile[];
    aggregateStatus:
        | "not_started"
        | "in_progress"
        | "submitted"
        | "approved"
        | "declined";
    uploadedCount: number;
    requiredCount: number;
}

interface StudentDocumentsResponse {
    documents: Record<string, DocumentTypeGroup>;
}

function calculateAggregateStatus(
    files: DocumentFile[],
    requiredCount: number,
): "not_started" | "in_progress" | "submitted" | "approved" | "declined" {
    if (files.length === 0) {
        return "not_started";
    }

    // If any file is declined, the whole group is declined
    const hasDeclined = files.some((f) => f.status === "declined");
    if (hasDeclined) {
        return "declined";
    }

    // If all files are approved, the group is approved
    const allApproved = files.every((f) => f.status === "approved");
    if (allApproved && files.length >= requiredCount) {
        return "approved";
    }

    // If we have enough files and they're submitted/approved
    if (files.length >= requiredCount) {
        const allSubmittedOrApproved = files.every(
            (f) => f.status === "submitted" || f.status === "approved",
        );
        if (allSubmittedOrApproved) {
            return "submitted";
        }
    }

    // Otherwise, it's in progress
    return "in_progress";
}

export async function GET() {
    try {
        const auth = await authenticateUser();
        if ("error" in auth) {
            return createErrorResponse("Unauthorized", 401);
        }

        // Get student record for current user
        const studentResult = await db
            .select({ id: students.id })
            .from(students)
            .where(eq(students.studentId, auth.userId))
            .limit(1);

        if (studentResult.length === 0) {
            return createErrorResponse("Student profile not found", 404);
        }

        const student = studentResult[0];

        // Fetch all documents for this student
        const studentDocuments = await db
            .select({
                id: documents.id,
                studentId: documents.studentId,
                documentType: documents.documentType,
                blobPath: documents.blobPath,
                status: documents.status,
                declinedReason: documents.declinedReason,
                uploadedAt: documents.uploadedAt,
                encryptedMetadata: documents.encryptedMetadata,
            })
            .from(documents)
            .where(eq(documents.studentId, student.id))
            .orderBy(desc(documents.uploadedAt));

        // Group documents by documentType
        const groupedDocuments: Record<string, DocumentTypeGroup> = {};

        // Initialize all document types
        documentTypes.forEach((docType) => {
            const requiredCount =
                docType.uploadType === "multiple" ? docType.minFiles || 1 : 1;

            groupedDocuments[docType.taskLabel] = {
                taskLabel: docType.taskLabel,
                files: [],
                aggregateStatus: "not_started",
                uploadedCount: 0,
                requiredCount,
            };
        });

        // Populate with actual documents
        studentDocuments.forEach((doc) => {
            const docType = getDocumentTypeByTaskLabel(doc.documentType);
            if (!docType) return;

            const file: DocumentFile = {
                id: doc.id,
                blobPath: doc.blobPath,
                status: doc.status,
                declinedReason: doc.declinedReason,
                uploadedAt: doc.uploadedAt,
                metadata: (doc.encryptedMetadata as any) || {},
            };

            if (groupedDocuments[doc.documentType]) {
                groupedDocuments[doc.documentType].files.push(file);
                groupedDocuments[doc.documentType].uploadedCount =
                    groupedDocuments[doc.documentType].files.length;
            }
        });

        // Calculate aggregate status for each group
        Object.keys(groupedDocuments).forEach((taskLabel) => {
            const group = groupedDocuments[taskLabel];
            group.aggregateStatus = calculateAggregateStatus(
                group.files,
                group.requiredCount,
            );
        });

        const response: StudentDocumentsResponse = {
            documents: groupedDocuments,
        };

        return createSuccessResponse(response, 200);
    } catch (error) {
        console.error("Error fetching student documents:", error);
        return createErrorResponse("Failed to fetch documents", 500);
    }
}
