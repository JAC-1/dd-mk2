import { createAdminClient } from "@/lib/supabase/admin";

export type StudentProvisionAction = "invited" | "existing";

export interface ProvisionStudentAuthUserInput {
  email: string;
  firstName: string;
  lastName: string;
}

export interface ProvisionStudentAuthUserResult {
  userId: string;
  action: StudentProvisionAction;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function findAuthUserIdByEmail(email: string): Promise<string | null> {
  const supabase = createAdminClient();
  const normalized = normalizeEmail(email);

  // Supabase Admin API does not reliably expose a direct get-by-email call.
  // Fall back to paginated list + filter.
  const perPage = 200;
  const maxPages = 20;

  for (let page = 1; page <= maxPages; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new Error(error.message || "Failed to list users");
    }

    const users = data?.users || [];
    const match = users.find((u) => (u.email || "").toLowerCase() === normalized);
    if (match?.id) {
      return match.id;
    }

    // If we got fewer than perPage, we're at the end.
    if (users.length < perPage) {
      return null;
    }
  }

  return null;
}

function looksLikeUserAlreadyExistsError(message: string) {
  const m = message.toLowerCase();
  return (
    m.includes("already") ||
    m.includes("registered") ||
    m.includes("exists") ||
    m.includes("duplicate")
  );
}

/**
 * Zero-trust friendly provisioning:
 * - Runs server-side using Supabase service-role
 * - Invites user by email (no default password handled by app)
 * - Sets role metadata used by guards
 */
export async function provisionStudentAuthUser(
  input: ProvisionStudentAuthUserInput,
): Promise<ProvisionStudentAuthUserResult> {
  const email = normalizeEmail(input.email);
  const supabase = createAdminClient();

  // Prefer generating an invite link. This does not require SMTP to be configured.
  // If you *do* have SMTP configured and want Supabase to email the invite, you can
  // swap this back to inviteUserByEmail.
  const { data, error } = await supabase.auth.admin.generateLink({
    type: "invite",
    email,
    options: {
      data: {
        role: "student",
        firstName: input.firstName,
        lastName: input.lastName,
      },
    },
  });

  if (!error && data?.user?.id) {
    return { userId: data.user.id, action: "invited" };
  }

  const message = error?.message || "Failed to invite user";

  console.error("Student auth provisioning failed", {
    email,
    message,
    code: (error as unknown as { code?: string })?.code,
    status: (error as unknown as { status?: number })?.status,
  });

  // If the user already exists, locate them by email and treat as existing.
  if (looksLikeUserAlreadyExistsError(message)) {
    const existingId = await findAuthUserIdByEmail(email);
    if (existingId) {
      return { userId: existingId, action: "existing" };
    }
  }

  throw new Error(`Supabase auth provisioning failed for ${email}: ${message}`);
}
