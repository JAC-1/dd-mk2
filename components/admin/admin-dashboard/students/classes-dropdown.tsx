import SelectionDropDown, {
  SelectProps,
} from "@/components/admin/admin-dashboard/students/select";

export default async function ClassesDropdown() {
  const classListData = await fetch("/api/classeslist");
  const classListArr: string[] = await classListData.json();

  const constructSelectProps: SelectProps = {
    title: "Classes",
    options: classListArr,
  };

  return <SelectionDropDown {...constructSelectProps} />;
}
