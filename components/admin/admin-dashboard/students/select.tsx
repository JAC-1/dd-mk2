import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface SelectOption {
  id: string;
  name: string;
}

export interface SelectProps {
  title: string;
  options: SelectOption[];
}

export default function SelectionDropDown({ ...props }: SelectProps) {
  return (
    <Select>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select a Class" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>{props.title}</SelectLabel>
          {props.options.map((option) => (
            <SelectItem key={option.id} value={option.id}>{option.name}</SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
