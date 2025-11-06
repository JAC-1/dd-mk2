import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FormCreator } from "@/components/forms";

export default async function FormCreatorPage() {
  const supabase = await createClient();
  const { data: authData, error } = await supabase.auth.getUser();
  
  if (error || !authData?.user) {
    redirect("/auth/login");
  }

  return (
    <div className="flex-1 w-full flex flex-col gap-8">
      <div>
        <h1 className="font-bold text-3xl">Create a New Form</h1>
        <p className="text-muted-foreground mt-2">
          Build your form by adding sections and fields. The JSON preview updates in real-time.
        </p>
      </div>
      <FormCreator />
    </div>
  );
}
