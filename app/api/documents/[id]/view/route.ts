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
        console.log(`Starting view for document ID: ${id}`);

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
        console.log("DEBUG VIEW: Available buckets:", buckets?.map(b => b.name) || "NONE", "Error:", bucketError);

        const bucketExists = buckets?.some(bucket => bucket.name === "Documents");
        console.log("DEBUG VIEW: Documents bucket exists:", bucketExists);

        if (bucketError || !bucketExists) {
            console.error("DEBUG VIEW: Bucket access error:", bucketError);
            return createErrorResponse("Storage bucket not accessible", 500);
        }



        // Generate signed URL for direct access
        const { data: signedUrlData, error } = await supabase.storage
            .from("Documents")
            .createSignedUrl(filePath, 3600); // 1 hour expiration

        console.log("DEBUG VIEW: Signed URL generation result:", { signedUrl: signedUrlData?.signedUrl ? "GENERATED" : "NULL", error });

        if (error || !signedUrlData?.signedUrl) {
            console.error("Supabase signed URL error:", error);
            return createErrorResponse("Failed to generate signed URL", 500);
        }

        const signedUrl = signedUrlData.signedUrl;
        console.log("DEBUG VIEW: Returning signed URL as JSON");
        // Return signed URL and metadata for client to use
        return new Response(JSON.stringify({
            signedUrl,
            metadata: document.encryptedMetadata
        }), {
            headers: {
                "Content-Type": "application/json",
            },
        });
    } catch (error) {
        console.error("Error viewing document:", error);
        return createErrorResponse("Internal server error", 500);
    }
}
