import SelectionDropDown, {
  SelectProps,
} from "@/components/admin/admin-dashboard/students/select";

export default async function ClassesDropdown() {
  const classListData = await fetch("/api/admin/lists/classes");
  const classListArr = await classListData.json();

  const constructSelectProps: SelectProps = {
    title: "Classes",
    options: classListArr,
  };

  return <SelectionDropDown {...constructSelectProps} />;
}
