"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Download, FileText, Loader2 } from "lucide-react";
import { fetchFormSubmissions } from "@/lib/api/forms";
import { downloadCSV } from "@/lib/utils/csv-export";
import SubmissionDetailDialog from "@/components/admin/admin-dashboard/forms/submission-detail-dialog";
import { AnimateText } from "@/components/ui/animate-text";

interface Submission {
    id: string;
    submittedAt: string;
    formData: any;
    formDefinition?: any;
    student: {
        id: string;
        firstName: string;
        lastName: string;
        email: string | null;
    };
}

export default function FormSubmissionsPage() {
    const params = useParams();
    const router = useRouter();
    const formId = params.formId as string;

    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedSubmission, setSelectedSubmission] =
        useState<Submission | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [language, setLanguage] = useState<"en" | "ja">("en");

    useEffect(() => {
        loadSubmissions();
    }, [formId]);

    const loadSubmissions = async () => {
        try {
            setLoading(true);
            const response = await fetchFormSubmissions(formId);
            setSubmissions(response.submissions || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load submissions",
            );
        } finally {
            setLoading(false);
        }
    };

    const buildFieldLabelMap = (
        formDefinition: any,
        lang: "en" | "ja" = "en",
    ) => {
        const map: Record<string, string> = {};
        if (!formDefinition?.sections) return map;

        formDefinition.sections.forEach((section: any) => {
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

    const handleExportCSV = () => {
        // Get field label map from the first submission (all should have same form definition)
        const fieldLabelMap =
            submissions.length > 0
                ? buildFieldLabelMap(submissions[0].formDefinition, language)
                : {};

        const csvData = submissions.map((sub) => {
            const baseData = {
                "Student Name": `${sub.student.firstName} ${sub.student.lastName}`,
                Email: sub.student.email || "",
                "Submitted At": new Date(sub.submittedAt).toLocaleString(),
                "Submission ID": sub.id,
            };

            // Map form data keys to their labels
            const formDataWithLabels: Record<string, any> = {};
            Object.entries(sub.formData).forEach(([key, value]) => {
                const label = fieldLabelMap[key] || key;
                formDataWithLabels[label] = value;
            });

            return { ...baseData, ...formDataWithLabels };
        });

        downloadCSV(csvData, `form-submissions-${formId}-${Date.now()}.csv`);
    };

    const handleRowClick = (submission: Submission) => {
        setSelectedSubmission(submission);
        setIsDialogOpen(true);
    };

    return (
        <div className="container mx-auto py-6">
            <div className="mb-6">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push("/admin-dashboard/forms")}
                    className="mb-4"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Forms
                </Button>

                <AnimateText
                    text="Form Submissions"
                    as="h1"
                    className="text-3xl font-bold"
                />
                <AnimateText
                    text="View and manage all submissions for this form"
                    as="p"
                    className="text-muted-foreground"
                    delay={0.1}
                />
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Submissions
                            </CardTitle>
                            <CardDescription>
                                {submissions.length} submission
                                {submissions.length !== 1 ? "s" : ""} received
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex gap-2 bg-muted p-1 rounded-md">
                                <Button
                                    size="sm"
                                    variant={
                                        language === "en" ? "default" : "ghost"
                                    }
                                    onClick={() => setLanguage("en")}
                                >
                                    English
                                </Button>
                                <Button
                                    size="sm"
                                    variant={
                                        language === "ja" ? "default" : "ghost"
                                    }
                                    onClick={() => setLanguage("ja")}
                                >
                                    日本語
                                </Button>
                            </div>
                            <Button
                                onClick={handleExportCSV}
                                disabled={submissions.length === 0 || loading}
                                variant="outline"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-8">
                            <p className="text-red-600 mb-4">{error}</p>
                            <Button onClick={loadSubmissions}>Try Again</Button>
                        </div>
                    ) : submissions.length === 0 ? (
                        <div className="text-center py-8">
                            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-muted-foreground">
                                No submissions yet
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Submitted At</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {submissions.map((submission) => (
                                    <TableRow
                                        key={submission.id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() =>
                                            handleRowClick(submission)
                                        }
                                    >
                                        <TableCell className="font-medium">
                                            {submission.student.firstName}{" "}
                                            {submission.student.lastName}
                                        </TableCell>
                                        <TableCell>
                                            {submission.student.email || (
                                                <span className="text-muted-foreground italic">
                                                    No email
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(
                                                submission.submittedAt,
                                            ).toLocaleString("en-US", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">
                                                View Details
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <SubmissionDetailDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                submission={selectedSubmission}
                language={language}
            />
        </div>
    );
}
