import { getAvailableForms as getAvailableFormsForEmail } from "@/app/api/forms/services/form-service";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

interface FormData {
  id: string;
  formType: string;
  formData: {
    title: string;
    titleJa?: string;
    description: string;
  };
}

interface DashboardPageProps {
  searchParams: Promise<{ submitted?: string }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const { submitted } = await searchParams;
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData?.user) {
    return <div>Please log in to access your dashboard.</div>;
  }

  const userEmail = authData.user.email;
  const userName = authData.user.user_metadata?.name || "Student Name";

  // Fetch available forms for this student
  const availableForms = (await getAvailableFormsForEmail(
    userEmail || ""
  )) as FormData[];

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Success message */}
      {submitted === "true" && (
        <div className="max-w-4xl mx-auto mb-6">
          <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
            <svg
              className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-green-800 dark:text-green-200 font-medium">
              Form submitted successfully! Thank you for your submission.
            </p>
          </div>
        </div>
      )}

      {/* Student name header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome, {userName}
        </h1>
      </div>

      {/* Required submissions section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-semibold mb-6 text-center">
          Required Submissions
        </h2>

        {availableForms.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No required submissions at this time.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableForms.map((form) => (
              <Link key={form.id} href={`/dashboard/forms/${form.id}`}>
                <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-primary/50 h-full">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {form.formData.titleJa || form.formData.title}
                    </CardTitle>
                    {form.formData.description && (
                      <p className="text-sm text-muted-foreground">
                        {form.formData.description}
                      </p>
                    )}
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
