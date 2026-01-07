"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Mail,
  Calendar,
  GraduationCap,
  Users,
  FileText,
  CheckCircle,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface StudentProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    enrolledAt: string;
    program?: {
      id: string;
      name: string;
    };
    class?: {
      id: string;
      name: string;
    };
    documentsCount: number;
    formsCompleted: number;
    totalForms: number;
  };
}

export default function StudentProfileDialog({
  open,
  onOpenChange,
  student,
}: StudentProfileDialogProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formCompletionPercentage =
    student.totalForms > 0
      ? (student.formsCompleted / student.totalForms) * 100
      : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <User className="h-6 w-6" />
            Student Profile
          </DialogTitle>
          <DialogDescription>
            Detailed information about the student
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  First Name
                </label>
                <p className="text-base">{student.firstName}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Last Name
                </label>
                <p className="text-base">{student.lastName}</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Address
              </label>
              <p className="text-base">
                {student.email || (
                  <span className="text-muted-foreground italic">
                    No email provided
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Enrolled At
              </label>
              <p className="text-base">{formatDate(student.enrolledAt)}</p>
            </div>
          </div>

          <Separator />

          {/* Enrollment Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Enrollment Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Program
                </label>
                <div>
                  {student.program ? (
                    <Badge variant="secondary" className="text-sm">
                      {student.program.name}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground italic text-sm">
                      Not assigned to a program
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Class
                </label>
                <div>
                  {student.class ? (
                    <Badge variant="outline" className="text-sm">
                      {student.class.name}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground italic text-sm">
                      Not assigned to a class
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Progress Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Progress Overview
            </h3>

            {/* Documents */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Documents Submitted
              </label>
              <div className="flex items-center gap-3">
                <div className="text-2xl font-bold">
                  {student.documentsCount}
                </div>
                <span className="text-muted-foreground">
                  document{student.documentsCount !== 1 ? "s" : ""} uploaded
                </span>
              </div>
            </div>

            {/* Forms */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Forms Completion
              </label>
              <div className="flex items-center gap-3">
                <div className="text-2xl font-bold">
                  {student.formsCompleted}/{student.totalForms}
                </div>
                <span className="text-muted-foreground">forms completed</span>
              </div>
              {student.totalForms > 0 && (
                <div className="space-y-2">
                  <Progress
                    value={formCompletionPercentage}
                    className="h-3"
                  />
                  <p className="text-sm text-muted-foreground">
                    {formCompletionPercentage.toFixed(0)}% complete
                  </p>
                </div>
              )}
              {student.totalForms === 0 && (
                <p className="text-sm text-muted-foreground italic">
                  No forms assigned yet
                </p>
              )}
            </div>
          </div>

          <Separator />

          {/* IDs Section (for admin reference) */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground">
              System Information
            </h3>
            <div className="grid grid-cols-1 gap-2 text-xs font-mono bg-muted p-3 rounded-md">
              <div>
                <span className="text-muted-foreground">Student ID:</span>{" "}
                {student.id}
              </div>
              {student.program && (
                <div>
                  <span className="text-muted-foreground">Program ID:</span>{" "}
                  {student.program.id}
                </div>
              )}
              {student.class && (
                <div>
                  <span className="text-muted-foreground">Class ID:</span>{" "}
                  {student.class.id}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
