import {
    createErrorResponse,
    createSuccessResponse,
} from "@/app/api/services/response-helpers";
import { authenticateUser } from "@/app/api/services/auth-service";
import { db } from "@/app/db";
import { documents, students } from "@/app/db/schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
    try {
        const auth = await authenticateUser();
        if ("error" in auth) {
            return createErrorResponse("Unauthorized", 401);
        }

        const formData = await request.formData();
        const file = formData.get("file");
        const documentType = formData.get("documentType");
        const isEncrypted = formData.get("isEncrypted") === "true";
        const originalMimeType = formData.get("originalMimeType") as string;
        const originalSize = formData.get("originalSize") as string;

        if (!(file instanceof File)) {
            return createErrorResponse("File is required", 400);
        }

        if (!documentType || typeof documentType !== "string") {
            return createErrorResponse("Document type is required", 400);
        }

        const studentResult = await db
            .select({ id: students.id })
            .from(students)
            .where(eq(students.studentId, auth.userId))
            .limit(1);

        if (studentResult.length === 0) {
            return createErrorResponse("Student profile not found", 404);
        }

        const student = studentResult[0];
        const extension = isEncrypted ? "enc" : (file.name.split(".").pop()?.toLowerCase() || "bin");
        const storageFileName = `${randomUUID()}.${extension}`;
        const storagePath = `${student.id}/${documentType}/${storageFileName}`;
        const blobPath = `Documents/${storagePath}`;

        const supabase = createAdminClient();
        const { error: uploadError } = await supabase.storage
            .from("Documents")
            .upload(storagePath, file, { upsert: true });

        if (uploadError) {
            console.error("Document upload failed:", uploadError);
            return createErrorResponse("Failed to upload document file", 500);
        }

        const [insertedDocument] = await db
            .insert(documents)
            .values({
                studentId: student.id,
                documentType,
                blobPath,
                encryptionKeyId: isEncrypted ? "system-v1" : null,
                uploadedBy: auth.userId,
                status: "submitted",
                encryptedMetadata: {
                    originalName: file.name,
                    mimeType: isEncrypted ? originalMimeType : file.type,
                    size: isEncrypted ? parseInt(originalSize) : file.size,
                    path: blobPath,
                    isEncrypted,
                },
            })
            .returning();

        return createSuccessResponse({ documentId: insertedDocument.id }, 201);
    } catch (error) {
        console.error("Error uploading document:", error);
        return createErrorResponse("Failed to upload document", 500);
    }
}
