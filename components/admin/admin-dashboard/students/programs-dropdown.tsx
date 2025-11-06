import SelectionDropDown, {
  SelectProps,
} from "@/components/admin/admin-dashboard/students/select";

export default async function ProgramsDropDown() {
  const programsListData = await fetch("/api/admin/lists/programs");
  const programsListArr = await programsListData.json();

  const constructSelectProps: SelectProps = {
    title: "Programs",
    options: programsListArr,
  };

  return <SelectionDropDown {...constructSelectProps} />;
}
