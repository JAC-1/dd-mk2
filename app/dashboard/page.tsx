import { getAvailableForms as getAvailableFormsForEmail } from '@/app/api/forms/services/form-service';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';

interface FormData {
  id: string;
  formType: string;
  formData: {
    title: string;
    titleJa?: string;
    description: string;
  };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData?.user) {
    return <div>Please log in to access your dashboard.</div>;
  }

  const userEmail = authData.user.email;
  const userName = authData.user.user_metadata?.name || 'Student Name'; // Placeholder name

  // Fetch available forms for this student
  const availableForms = (await getAvailableFormsForEmail(userEmail || '')) as FormData[];

  return (
    <div className="container mx-auto px-6 py-8">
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
              <Card
                key={form.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
              >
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
