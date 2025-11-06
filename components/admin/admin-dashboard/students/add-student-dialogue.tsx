import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// import ClassesDropdown from "./classes-dropdown";
// import ProgramsDropdown from "./classes-dropdown";

export default function StudentDialogue() {
  return (
    <Dialog>
      <form className="overflow-auto max-h-[500px]">
        <DialogTrigger asChild>
          <Button variant="outline">Add Student</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] overflow-scroll max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
            <DialogDescription>
              Add a new student to dreamdocs. Adding a new student that is
              already in Dream Docs will update their values.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="name-1">Name</Label>
              <Input id="name-1" name="name" placeholder="Yamada Taro" />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                placeholder="something@email.com"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="email">Class</Label>
              <Input
                id="program"
                name="email"
                placeholder="something@email.com"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="email">Program</Label>
              <Input
                id="program"
                name="email"
                placeholder="something@email.com"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Add Student</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
