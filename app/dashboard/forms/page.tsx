import { getAvailableForms as getAvailableFormsForEmail } from "@/app/api/forms/services/form-service";
import { AnimateText } from "@/components/ui/animate-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import type { FormData } from "@/types/form";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";

type AvailableForm = {
  id: string;
  formType: string;
  formData: FormData;
  createdAt: string;
};

export default async function DashboardFormsPage() {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData?.user?.email) {
    return <div>Please log in to access your dashboard.</div>;
  }

  const availableForms = (await getAvailableFormsForEmail(
    authData.user.email,
  )) as AvailableForm[];

  return (
    <div className="container mx-auto px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" aria-label="Back to dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
      </div>
      <div className="mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" aria-label="Back to dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <AnimateText>
          <h1 className="text-3xl font-bold">Forms</h1>
        </AnimateText>
        <AnimateText delay={0.08}>
          <p className="text-muted-foreground">
            Complete and submit your required forms.
          </p>
        </AnimateText>
      </div>

      <Card className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500 delay-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Required Submissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {availableForms.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No required submissions at this time.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Form</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Description
                  </TableHead>
                  <TableHead className="w-[140px] text-right">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {availableForms.map((form) => (
                  <TableRow key={form.id}>
                    <TableCell className="font-medium">
                      {(form.formData as any).title || (form.formData as any).titleJa || ""}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground max-w-[520px] whitespace-normal">
                      {(form.formData as any).description || (form.formData as any).descriptionJa || ""}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm">
                        <Link href={`/dashboard/forms/${form.id}`}>Open</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
