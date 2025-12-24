import { AnimateText } from "@/components/ui/animate-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { documentTypes } from "@/lib/document-types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/app/db";
import { documents, students } from "@/app/db/schema";
import { eq, desc } from "drizzle-orm";
import type {
    DocumentTypeGroup,
    StudentDocumentFile,
} from "@/lib/api/documents";
import { ExpandableDocumentRow } from "@/components/documents/expandable-document-row";

export default async function DocumentsPage() {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();

    if (!authData?.user) {
        return <div>ログインしてください</div>;
    }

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
                    blobPath: documents.blobPath,
                    status: documents.status,
                    declinedReason: documents.declinedReason,
                    uploadedAt: documents.uploadedAt,
                    encryptedMetadata: documents.encryptedMetadata,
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

                const files: StudentDocumentFile[] = typeDocuments.map(
                    (doc) => ({
                        id: doc.id,
                        blobPath: doc.blobPath,
                        status: doc.status,
                        declinedReason: doc.declinedReason,
                        uploadedAt: doc.uploadedAt,
                        metadata: (doc.encryptedMetadata as any) || {},
                    }),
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
                    files,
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

    return (
        <div className="container mx-auto py-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
            <div className="mb-4 flex items-center justify-between">
                <Link href="/dashboard">
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Back to dashboard"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
            </div>
            <div className="mb-6">
                <AnimateText>
                    <h1 className="text-3xl font-bold mb-2">書類提出</h1>
                </AnimateText>
                <AnimateText delay={0.08}>
                    <p className="text-muted-foreground">
                        留学プログラムに必要な書類をアップロードしてください
                    </p>
                </AnimateText>
            </div>

            <Card className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500 delay-100">
                <CardHeader>
                    <CardTitle>書類提出</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]"></TableHead>
                                <TableHead>書類</TableHead>
                                <TableHead className="hidden md:table-cell">
                                    要件
                                </TableHead>
                                <TableHead>ステータス</TableHead>
                                <TableHead className="hidden md:table-cell">
                                    進捗
                                </TableHead>
                                <TableHead className="text-right w-[180px]">
                                    操作
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {documentTypes.map((config) => {
                                const group = documentGroups[config.taskLabel];
                                if (!group) return null;

                                return (
                                    <ExpandableDocumentRow
                                        key={config.taskLabel}
                                        config={config}
                                        group={group}
                                    />
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
