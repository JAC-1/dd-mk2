import { Button } from "@/components/ui/button";
import StudentDialogue from "@/components/admin/admin-dashboard/students/add-student-dialogue";

export default function StudentPage() {
  // const supabase = await createClient();

  // const { data, error } = await supabase.auth.getClaims();
  // console.log(data?.claims);

  // if (error || !data?.claims || data.claims.user_role !== "admin") {
  //   redirect("/auth/login");
  // }

  // use shadcn to make a button that uses drizzle to add a new student

  return (
    <div>
      <h1>StudentPage</h1>
      <StudentDialogue />
    </div>
  );
}
