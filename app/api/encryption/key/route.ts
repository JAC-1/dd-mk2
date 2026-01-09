import { authenticateUser } from "@/app/api/services/auth-service";
import { createErrorResponse, createSuccessResponse } from "@/app/api/services/response-helpers";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Server-side endpoint to retrieve the encryption key
 * Only authenticated users can access this
 *
 * This endpoint retrieves the encryption key from environment variables.
 * The key is used by the client to encrypt/decrypt documents and form submissions.
 *
 * CONFIGURATION OPTIONS:
 *
 * Option A: Environment Variable (DEFAULT)
 * - Set ENCRYPTION_KEY_V1 in your .env.local or deployment platform
 * - Simple, recommended for most setups
 *
 * Option B: Supabase Vault (ALTERNATIVE)
 * - Store key in Supabase Vault instead of environment variables
 * - More secure for managed database setups
 * - To enable:
 *   1. Run `npx tsx lib/encryption/generate-key.ts`
 *   2. Go to Supabase Dashboard → SQL Editor
 *   3. Run: SELECT vault.create_secret('encryption_key_v1', '<key>', 'System-wide encryption key');
 *   4. Uncomment the Supabase code below and comment out the env var code
 */
export async function GET(request: Request) {
  try {
    const auth = await authenticateUser();
    if ("error" in auth) {
      return createErrorResponse("Unauthorized", 401);
    }

    let encryptionKey: string | undefined;

    // OPTION A: Environment Variable (Current Implementation)
    encryptionKey = process.env.ENCRYPTION_KEY_V1;

    /* OPTION B: Supabase Vault (Uncomment to use instead)
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase.rpc("vault.read_secret", {
        secret_name: "encryption_key_v1",
      });

      if (error) {
        console.error("Failed to retrieve key from Supabase Vault:", error);
        throw error;
      }

      encryptionKey = data;
    } catch (vaultError) {
      console.error("Supabase Vault error:", vaultError);
      return createErrorResponse("Failed to retrieve encryption key from vault", 500);
    }
    */

    if (!encryptionKey) {
      console.error("ENCRYPTION_KEY_V1 environment variable is not set");
      return createErrorResponse(
        "Encryption key not configured. Set ENCRYPTION_KEY_V1 environment variable or configure Supabase Vault.",
        500
      );
    }

    // Return the key to the authenticated client
    return createSuccessResponse({ key: encryptionKey });
  } catch (error) {
    console.error("Error retrieving encryption key:", error);
    return createErrorResponse("Failed to retrieve encryption key", 500);
  }
}
