import { Button } from "@/components/ui/button";
import AddProgramDialog from "@/components/admin/admin-dashboard/programs/add-program-dialog";

export default function ProgramsPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Programs</h1>
        <AddProgramDialog />
      </div>
      <div className="space-y-4">
        {/* Programs list will go here */}
        <p className="text-muted-foreground">Programs management coming soon...</p>
      </div>
    </div>
  );
}
