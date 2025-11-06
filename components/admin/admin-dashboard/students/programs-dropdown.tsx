import SelectionDropDown, {
  SelectProps,
} from "@/components/admin/admin-dashboard/students/select";

export default async function ProgramsDropDown() {
  const programsListData = await fetch("/api/programslist"); // Should return a list of classes
  const programsListArr: string[] = await programsListData.json();

  const constructSelectProps: SelectProps = {
    title: "Classes",
    options: programsListArr,
  };

  return <SelectionDropDown {...constructSelectProps} />;
}
