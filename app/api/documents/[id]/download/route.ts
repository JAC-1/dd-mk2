import { isAdmin } from "@/app/api/services/auth-guard";
import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse } from "@/app/api/services/response-helpers";
import { db } from "@/app/db";
import { documents } from "@/app/db/schema";
import { createClient } from "@/lib/supabase/server";
import { eq } from "drizzle-orm";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { id } = await params;
        console.log(`Starting download for document ID: ${id}`);

        // Authenticate user
        const auth = await authenticateUser();
        if ("error" in auth) {
            return createErrorResponse("Unauthorized", 401);
        }

        // Check admin permissions (expand later for student access)
        if (!isAdmin(auth.userRole)) {
            return createErrorResponse("Forbidden", 403);
        }

        const documentId = id;

        // Fetch document metadata from DB
        const docResult = await db
            .select()
            .from(documents)
            .where(eq(documents.id, documentId))
            .limit(1);

        if (docResult.length === 0) {
            return createErrorResponse("Document not found", 404);
        }

        const document = docResult[0];

        // Strip bucket prefix from blobPath if present
        const filePath = document.blobPath.startsWith('Documents/') ? document.blobPath.substring('Documents/'.length) : document.blobPath;

        // Check bucket existence first
        const supabase = await createClient();
        const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
        console.log("DEBUG DOWNLOAD: Available buckets:", buckets?.map(b => b.name) || "NONE", "Error:", bucketError);

        const bucketExists = buckets?.some(bucket => bucket.name === "Documents");
        console.log("DEBUG DOWNLOAD: Documents bucket exists:", bucketExists);

        if (bucketError || !bucketExists) {
            console.error("DEBUG DOWNLOAD: Bucket access error:", bucketError);
            return createErrorResponse("Storage bucket not accessible", 500);
        }

        // Download file from Supabase storage
        const { data, error } = await supabase.storage
            .from("Documents")
            .download(filePath);

        console.log("DEBUG DOWNLOAD: Download result:", { data: data ? "RECEIVED" : "NULL", error, contentType: data?.type });

        if (error || !data) {
            console.error("Supabase download error:", error);
            return createErrorResponse("Failed to download file", 500);
        }

        // Convert to ArrayBuffer
        const arrayBuffer = await data.arrayBuffer();
        console.log("DEBUG DOWNLOAD: ArrayBuffer size:", arrayBuffer.byteLength);

        // Use the content type from the Blob
        const contentType = data.type || "application/octet-stream";
        console.log("DEBUG DOWNLOAD: Using content type:", contentType);

        // Determine file extension for filename
        const fileExtension = document.blobPath.split(".").pop()?.toLowerCase() || "";
        console.log("DEBUG DOWNLOAD: File extension:", fileExtension);

        const filename = `${document.documentType}.${fileExtension}`;
        console.log("DEBUG DOWNLOAD: Filename:", filename);

        // Return file as downloadable response
        console.log("DEBUG DOWNLOAD: Returning file response");
        return new Response(arrayBuffer, {
            headers: {
                "Content-Type": contentType,
                "Content-Disposition": `attachment; filename="${filename}"`,
            },
        });
    } catch (error) {
        console.error("Error downloading document:", error);
        return createErrorResponse("Internal server error", 500);
    }
}
