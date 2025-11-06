import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface SelectProps {
  title: string;
  options: string[];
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
            <SelectItem value={option.toLocaleLowerCase()}>{option}</SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
