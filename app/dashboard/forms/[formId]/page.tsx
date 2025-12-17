import {
  checkFormAccess,
  getFormById,
} from "@/app/api/forms/services/form-service";
import { FormRenderer } from "@/components/forms/form-renderer";
import { AnimateText } from "@/components/ui/animate-text";
import { Button } from "@/components/ui/button";
import { requireUserSession } from "@/lib/auth/require-user";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

interface FormPageProps {
  params: Promise<{ formId: string }>;
}

export default async function FormPage({ params }: FormPageProps) {
  // Require student or parent authentication
  const user = await requireUserSession(["student", "parent"]);

  if (!user?.email) {
    redirect("/auth/login");
  }

  const { formId } = await params;

  // Check access
  const accessCheck = await checkFormAccess(user.email, formId);

  if (!accessCheck.hasAccess) {
    return (
      <div className="container mx-auto px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Form Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The form you&apos;re looking for doesn&apos;t exist or you don&apos;t have access to
            it.
          </p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (accessCheck.alreadySubmitted) {
    return (
      <div className="container mx-auto px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Already Submitted</h1>
          <p className="text-muted-foreground mb-6">
            You have already submitted this form. Each form can only be
            submitted once.
          </p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Get the form data
  const form = await getFormById(formId);

  if (!form) {
    return (
      <div className="container mx-auto px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Form Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The form you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <AnimateText>
          <h1 className="text-3xl font-bold mb-2">
            {form.formData.titleJa || form.formData.title}
          </h1>
        </AnimateText>
        <AnimateText delay={0.08}>
          <p className="text-muted-foreground">
            {form.formData.descriptionJa || form.formData.description}
          </p>
        </AnimateText>
      </div>

      {/* Form renderer */}
      <FormRenderer
        formId={formId}
        formData={form.formData}
        userEmail={user.email}
      />
    </div>
  );
}
