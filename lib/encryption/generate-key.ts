/**
 * Generate a 256-bit AES-GCM encryption key
 * Run this script once with: npx tsx lib/encryption/generate-key.ts
 * Copy the output and store it as an environment variable or secret
 */

async function generateKey(): Promise<void> {
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true, // extractable for export
    ["encrypt", "decrypt"]
  );

  const exported = await crypto.subtle.exportKey("raw", key);
  const bytes = new Uint8Array(exported);

  // Convert to base64
  let binaryString = "";
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  const base64Key = btoa(binaryString);

  console.log("\n" + "=".repeat(70));
  console.log("Generated 256-bit AES-GCM Encryption Key (Base64)");
  console.log("=".repeat(70));
  console.log(base64Key);
  console.log("=".repeat(70) + "\n");

  console.log("SETUP INSTRUCTIONS:");
  console.log("\n" + "-".repeat(70));
  console.log("OPTION A: Environment Variable (Recommended - Simplest)");
  console.log("-".repeat(70));
  console.log("\n1. Local Development (.env.local):");
  console.log("   Add to your .env.local file:");
  console.log(`   ENCRYPTION_KEY_V1=${base64Key}`);
  console.log("\n2. Production (Vercel/Hosting):");
  console.log("   Add as an environment variable in your deployment platform:");
  console.log("   - Name: ENCRYPTION_KEY_V1");
  console.log(`   - Value: ${base64Key}`);
  console.log("\n3. Docker/Self-Hosted:");
  console.log("   Set the environment variable when running:");
  console.log(`   ENCRYPTION_KEY_V1='${base64Key}' npm run build && npm start`);

  console.log("\n" + "-".repeat(70));
  console.log("OPTION B: Supabase Vault (If using Supabase)");
  console.log("-".repeat(70));
  console.log("\n1. Go to Supabase Dashboard → SQL Editor");
  console.log("2. Run the following SQL to create the secret:");
  console.log("\n   SELECT vault.create_secret(");
  console.log("     'encryption_key_v1',");
  console.log(`     '${base64Key}',`);
  console.log("     'System-wide encryption key for documents and forms'");
  console.log("   );");
  console.log("\n3. Then update app/api/encryption/key/route.ts to use Supabase Vault instead");

  console.log("\n" + "=".repeat(70) + "\n");
}

generateKey().catch(console.error);
