import { getAvailableForms as getAvailableFormsForEmail } from "@/app/api/forms/services/form-service";
import { AnimateText } from "@/components/ui/animate-text";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    documentTypes,
    getDocumentTypeByTaskLabel,
} from "@/lib/document-types";
import { createClient } from "@/lib/supabase/server";
import type { DocumentStatus } from "@/types/document";
import type { FormData } from "@/types/form";
import {
    ArrowRight,
    Badge,
    BadgeAlert,
    BadgeCheck,
    CircleDashed,
    FileText,
    Upload,
} from "lucide-react";
import Link from "next/link";
import { db } from "@/app/db";
import { documents, students } from "@/app/db/schema";
import { eq, desc } from "drizzle-orm";
import type { DocumentTypeGroup } from "@/lib/api/documents";

type AvailableForm = {
    id: string;
    formType: string;
    formData: FormData;
    createdAt: string;
};

interface DashboardPageProps {
    searchParams: Promise<{ submitted?: string }>;
}

export default async function DashboardPage({
    searchParams,
}: DashboardPageProps) {
    const { submitted } = await searchParams;
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();

    if (!authData?.user) {
        return <div>Please log in to access your dashboard.</div>;
    }

    const userEmail = authData.user.email;
    const userName = authData.user.user_metadata?.name || "Student Name";

    // Fetch available forms for this student
    const availableForms = (await getAvailableFormsForEmail(
        userEmail || "",
    )) as AvailableForm[];

    // Fetch student's documents
    let documentGroups: Record<string, DocumentTypeGroup> = {};

    try {
        const studentResult = await db
            .select({ id: students.id })
            .from(students)
            .where(eq(students.studentId, authData.user.id))
            .limit(1);

        if (studentResult.length > 0) {
            const student = studentResult[0];

            const studentDocuments = await db
                .select({
                    id: documents.id,
                    documentType: documents.documentType,
                    status: documents.status,
                    declinedReason: documents.declinedReason,
                    uploadedAt: documents.uploadedAt,
                })
                .from(documents)
                .where(eq(documents.studentId, student.id))
                .orderBy(desc(documents.uploadedAt));

            // Group documents by type
            documentTypes.forEach((docType) => {
                const requiredCount =
                    docType.uploadType === "multiple"
                        ? docType.minFiles || 1
                        : 1;

                const typeDocuments = studentDocuments.filter(
                    (d) => d.documentType === docType.taskLabel,
                );

                let aggregateStatus: DocumentTypeGroup["aggregateStatus"] =
                    "not_started";

                if (typeDocuments.length === 0) {
                    aggregateStatus = "not_started";
                } else {
                    const hasDeclined = typeDocuments.some(
                        (d) => d.status === "declined",
                    );
                    if (hasDeclined) {
                        aggregateStatus = "declined";
                    } else {
                        const allApproved = typeDocuments.every(
                            (d) => d.status === "approved",
                        );
                        if (
                            allApproved &&
                            typeDocuments.length >= requiredCount
                        ) {
                            aggregateStatus = "approved";
                        } else if (typeDocuments.length >= requiredCount) {
                            const allSubmittedOrApproved = typeDocuments.every(
                                (d) =>
                                    d.status === "submitted" ||
                                    d.status === "approved",
                            );
                            if (allSubmittedOrApproved) {
                                aggregateStatus = "submitted";
                            } else {
                                aggregateStatus = "in_progress";
                            }
                        } else {
                            aggregateStatus = "in_progress";
                        }
                    }
                }

                documentGroups[docType.taskLabel] = {
                    taskLabel: docType.taskLabel,
                    files: [],
                    aggregateStatus,
                    uploadedCount: typeDocuments.length,
                    requiredCount,
                };
            });
        }
    } catch (error) {
        console.error("Error fetching documents:", error);
        // Initialize with empty state if error
        documentTypes.forEach((docType) => {
            documentGroups[docType.taskLabel] = {
                taskLabel: docType.taskLabel,
                files: [],
                aggregateStatus: "not_started",
                uploadedCount: 0,
                requiredCount:
                    docType.uploadType === "multiple"
                        ? docType.minFiles || 1
                        : 1,
            };
        });
    }

    const previewCount = 5;
    const previewForms = availableForms.slice(0, previewCount);
    const previewDocuments = documentTypes.slice(0, previewCount);

    const getDocumentStatus = (taskLabel: string): DocumentStatus => {
        const group = documentGroups[taskLabel];
        if (!group) {
            return {
                taskLabel,
                status: "not_started",
                uploadedFiles: 0,
                requiredFiles: 1,
            };
        }
        return {
            taskLabel,
            status: group.aggregateStatus,
            uploadedFiles: group.uploadedCount,
            requiredFiles: group.requiredCount,
        };
    };

    const getStatusMeta = (status: DocumentStatus["status"]) => {
        switch (status) {
            case "approved":
                return {
                    icon: <BadgeCheck className="h-5 w-5 text-emerald-700" />,
                    pillClass: "bg-emerald-100 border border-emerald-200",
                };
            case "submitted":
                return {
                    icon: <Badge className="h-5 w-5 text-amber-700" />,
                    pillClass: "bg-amber-100 border border-amber-200",
                };
            case "declined":
                return {
                    icon: <BadgeAlert className="h-5 w-5 text-rose-700" />,
                    pillClass: "bg-rose-100 border border-rose-200",
                };
            case "in_progress":
                return {
                    icon: <Badge className="h-5 w-5 text-amber-700" />,
                    pillClass: "bg-amber-100 border border-amber-200",
                };
            default:
                return {
                    icon: <CircleDashed className="h-5 w-5 text-slate-400" />,
                    pillClass: "bg-slate-100 border border-slate-200",
                };
        }
    };

    const renderDocumentAction = (taskLabel: string) => {
        const status = getDocumentStatus(taskLabel);
        const isLocked =
            status.status === "submitted" || status.status === "approved";
        const isDeclined = status.status === "declined";

        const buttonClasses = isLocked
            ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
            : isDeclined
              ? "bg-rose-600 text-white hover:bg-rose-700"
              : "";

        return (
            <Button
                asChild={!isLocked}
                size="sm"
                variant={
                    isLocked
                        ? "outline"
                        : isDeclined
                          ? "destructive"
                          : "default"
                }
                className={buttonClasses}
                disabled={isLocked}
            >
                {isLocked ? (
                    <span>Upload</span>
                ) : (
                    <Link href={`/dashboard/documents/${taskLabel}`}>
                        Upload
                    </Link>
                )}
            </Button>
        );
    };

    return (
        <div className="container mx-auto px-6 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
            {/* Success message */}
            {submitted === "true" && (
                <div className="max-w-4xl mx-auto mb-6">
                    <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
                        <svg
                            className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                            Form submitted successfully! Thank you for your
                            submission.
                        </p>
                    </div>
                </div>
            )}

            {/* Student name header */}
            <div className="text-center mb-8">
                <AnimateText>
                    <h1 className="text-3xl font-bold text-foreground">
                        Welcome, {userName}
                    </h1>
                </AnimateText>
            </div>

            <div className="max-w-5xl mx-auto space-y-10">
                {/* Forms preview */}
                <Card className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500 delay-100">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <CardTitle>Required Submissions</CardTitle>
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/dashboard/forms" className="gap-1">
                                View all <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <div className="px-6 pb-6">
                        {availableForms.length === 0 ? (
                            <div className="text-center py-10">
                                <p className="text-muted-foreground">
                                    No required submissions at this time.
                                </p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Form</TableHead>
                                        <TableHead className="hidden md:table-cell">
                                            Description
                                        </TableHead>
                                        <TableHead className="w-[140px] text-right">
                                            Action
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {previewForms.map((form) => (
                                        <TableRow key={form.id}>
                                            <TableCell className="font-medium">
                                                {form.formData.titleJa ||
                                                    form.formData.title}
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell text-muted-foreground max-w-[520px] whitespace-normal">
                                                {form.formData.descriptionJa ||
                                                    form.formData.description}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button asChild size="sm">
                                                    <Link
                                                        href={`/dashboard/forms/${form.id}`}
                                                    >
                                                        Open
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </div>
                </Card>

                {/* Documents preview */}
                <Card className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500 delay-150">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <CardTitle>Document Submissions</CardTitle>
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/dashboard/documents" className="gap-1">
                                View all <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <div className="px-6 pb-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Document</TableHead>
                                    <TableHead>Requirement</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="w-[140px] text-right">
                                        Action
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {previewDocuments.map((docType) => (
                                    <TableRow key={docType.taskLabel}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                {docType.uploadType ===
                                                "multiple" ? (
                                                    <Upload className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                )}
                                                {docType.title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {docType.uploadType === "multiple"
                                                ? `${docType.minFiles}-${docType.maxFiles} photos`
                                                : "1 file required"}
                                        </TableCell>
                                        <TableCell>
                                            {(() => {
                                                const status =
                                                    getDocumentStatus(
                                                        docType.taskLabel,
                                                    );
                                                const meta = getStatusMeta(
                                                    status.status,
                                                );
                                                return (
                                                    <span
                                                        className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${meta.pillClass}`}
                                                    >
                                                        {meta.icon}
                                                    </span>
                                                );
                                            })()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {renderDocumentAction(
                                                docType.taskLabel,
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>
        </div>
    );
}
