"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { User, Calendar, FileText } from "lucide-react";

interface SubmissionDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    submission: {
        id: string;
        submittedAt: string;
        formData: any;
        formDefinition?: any;
        student: {
            firstName: string;
            lastName: string;
            email: string | null;
        };
    } | null;
    language?: "en" | "ja";
}

export default function SubmissionDetailDialog({
    open,
    onOpenChange,
    submission,
    language = "en",
}: SubmissionDetailDialogProps) {
    if (!submission) return null;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Build a map of field IDs to their labels from the form definition
    const buildFieldLabelMap = (lang: "en" | "ja") => {
        const map: Record<string, string> = {};
        if (!submission.formDefinition?.sections) return map;

        submission.formDefinition.sections.forEach((section: any) => {
            if (section.fields) {
                section.fields.forEach((field: any) => {
                    if (lang === "ja") {
                        map[field.id] =
                            field.titleJa ||
                            field.title ||
                            field.label ||
                            field.id;
                    } else {
                        map[field.id] = field.title || field.label || field.id;
                    }
                });
            }
        });

        return map;
    };

    // Build a map of choice IDs to their labels for resolving stored choice IDs
    const buildChoiceLabelMap = (lang: "en" | "ja") => {
        const map: Record<string, string> = {};
        if (!submission.formDefinition?.sections) return map;

        submission.formDefinition.sections.forEach((section: any) => {
            if (section.fields) {
                section.fields.forEach((field: any) => {
                    if (field.choices) {
                        field.choices.forEach((choice: any) => {
                            const label =
                                lang === "ja"
                                    ? choice.labelJa || choice.label
                                    : choice.label || choice.labelJa;
                            // Map both the choice ID and the choice value to the label
                            if (choice.id) map[choice.id] = label || choice.id;
                            if (choice.value) map[choice.value] = label || choice.value;
                        });
                    }
                });
            }
        });

        return map;
    };

    const fieldLabelMap = buildFieldLabelMap(language);
    const choiceLabelMap = buildChoiceLabelMap(language);

    // Resolve a value to its display label (handles choice IDs)
    const resolveValue = (value: any): string => {
        if (Array.isArray(value)) {
            return value
                .map((v) => choiceLabelMap[v] || v)
                .join(", ");
        }
        return choiceLabelMap[value] || String(value);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center gap-2">
                        <FileText className="h-6 w-6" />
                        Form Submission Details
                    </DialogTitle>
                    <DialogDescription>
                        Submitted by {submission.student.firstName}{" "}
                        {submission.student.lastName}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Student Information */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Student Information
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">
                                    Name
                                </label>
                                <p className="text-base">
                                    {submission.student.firstName}{" "}
                                    {submission.student.lastName}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">
                                    Email
                                </label>
                                <p className="text-base">
                                    {submission.student.email || (
                                        <span className="italic text-muted-foreground">
                                            No email
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Submitted At
                            </label>
                            <p className="text-base">
                                {formatDate(submission.submittedAt)}
                            </p>
                        </div>
                    </div>

                    <Separator />

                    {/* Form Data */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Submission Data
                        </h3>
                        <div className="space-y-4">
                            {Object.entries(submission.formData)
                                .filter(
                                    ([key]) =>
                                        !key.startsWith("_"), // Filter out internal keys like _decryptionError
                                )
                                .map(([key, value]) => (
                                    <div key={key} className="space-y-2">
                                        <label className="text-sm font-medium text-muted-foreground">
                                            {fieldLabelMap[key] || key}
                                        </label>
                                        <div className="text-base bg-muted p-3 rounded-md">
                                            <p>{resolveValue(value)}</p>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>

                    <Separator />

                    {/* System Information */}
                    <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-muted-foreground">
                            System Information
                        </h3>
                        <div className="text-xs font-mono bg-muted p-3 rounded-md">
                            <div>
                                <span className="text-muted-foreground">
                                    Submission ID:
                                </span>{" "}
                                {submission.id}
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
