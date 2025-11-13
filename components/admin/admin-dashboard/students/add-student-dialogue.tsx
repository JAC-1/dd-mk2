"use client";

import { useState, useEffect, useRef } from "react";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserPlus } from "lucide-react";
import { createStudent } from "@/lib/api/students";

interface SelectOption {
  id: string;
  name: string;
}

interface StudentDialogueProps {
  onStudentAdded?: () => void;
  programs?: SelectOption[];
  classes?: SelectOption[];
}

export default function StudentDialogue({
  onStudentAdded,
  programs: initialPrograms = [],
  classes: initialClasses = [],
}: StudentDialogueProps = {}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [programs, setPrograms] = useState<SelectOption[]>(initialPrograms);
  const [classes, setClasses] = useState<SelectOption[]>(initialClasses);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("Fetching programs and classes...");
        const [programsRes, classesRes] = await Promise.all([
          fetch("/api/admin/lists/programs"),
          fetch("/api/admin/lists/classes"),
        ]);

        console.log("Programs response:", programsRes.status, programsRes.ok);
        if (programsRes.ok) {
          const programsData = await programsRes.json();
          console.log("Programs data:", programsData);
          setPrograms(programsData);
        } else {
          console.error("Failed to fetch programs:", programsRes.status, await programsRes.text());
        }

        console.log("Classes response:", classesRes.status, classesRes.ok);
        if (classesRes.ok) {
          const classesData = await classesRes.json();
          console.log("Classes data:", classesData);
          setClasses(classesData);
        } else {
          console.error("Failed to fetch classes:", classesRes.status, await classesRes.text());
        }
      } catch (err) {
        console.error("Failed to fetch programs and classes:", err);
        setError("Failed to load programs and classes. Please try again.");
      }
    };

    console.log("Dialog open:", open, "Initial programs length:", initialPrograms.length, "Initial classes length:", initialClasses.length);
    if (open && (!initialPrograms.length || !initialClasses.length)) {
      console.log("Fetching data because initial data is empty");
      fetchData();
    } else if (open) {
      console.log("Using initial data from props");
      setPrograms(initialPrograms);
      setClasses(initialClasses);
    }
  }, [open, initialPrograms.length, initialClasses.length]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const email = formData.get("email") as string;
    const programId = formData.get("programId") as string;
    const classId = formData.get("classId") as string;

    try {
      if (!firstName || !lastName) {
        setError("First name and last name are required");
        return;
      }

      await createStudent({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email?.trim() || undefined,
        programId: programId?.trim() || undefined,
        classId: classId?.trim() || undefined,
      });

      // Reset form and close dialog
      formRef.current?.reset();
      setOpen(false);

      // Call callback if provided
      onStudentAdded?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add student");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Add Student
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form ref={formRef} onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
            <DialogDescription>
              Add a new student to Dream Docs. Adding a student that already
              exists will update their information.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                name="firstName"
                placeholder="John"
                required
                autoFocus
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input id="lastName" name="lastName" placeholder="Doe" required />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="john.doe@example.com"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="programId">Program</Label>
              <Select name="programId">
                <SelectTrigger tabIndex={0}>
                  <SelectValue placeholder="Select a program" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Programs</SelectLabel>
                    {programs.length > 0 ? (
                      programs.map((program) => (
                        <SelectItem key={program.id} value={program.id} tabIndex={0}>
                          {program.name}
                        </SelectItem>
                      ))
                    ) : (
                      <>
                        <SelectItem value="default-program-1" tabIndex={0}>
                          Summer Program 2024
                        </SelectItem>
                        <SelectItem value="default-program-2" tabIndex={0}>
                          Fall Program 2024
                        </SelectItem>
                        <SelectItem value="default-program-3" tabIndex={0}>
                          Winter Program 2025
                        </SelectItem>
                      </>
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3">
              <Label htmlFor="classId">Class</Label>
              <Select name="classId">
                <SelectTrigger tabIndex={0}>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Classes</SelectLabel>
                    {classes.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id} tabIndex={0}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Student"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
