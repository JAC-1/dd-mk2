"use client";

import { DocumentViewerDialog } from "@/components/admin/admin-dashboard/documents/document-viewer-dialog";
import { AnimateText } from "@/components/ui/animate-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    fetchDocuments,
    downloadDocument,
    type DocumentFile,
} from "@/lib/api/documents";
import { Calendar, Download, Eye, FileText, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<DocumentFile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedDocument, setSelectedDocument] =
        useState<DocumentFile | null>(null);
    const [viewerOpen, setViewerOpen] = useState(false);

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetchDocuments();
            setDocuments(response.documents || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to load documents",
            );
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return "Unknown";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatFileSize = (bytes: number) => {
        if (!bytes) return "Unknown";
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return (
            Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]
        );
    };

    const getFileTypeFromMimetype = (mimetype: string) => {
        if (!mimetype) return "file";
        if (mimetype.startsWith("image/")) return "image";
        if (mimetype.startsWith("video/")) return "video";
        if (mimetype.startsWith("audio/")) return "audio";
        if (mimetype === "application/pdf") return "pdf";
        if (mimetype.includes("document") || mimetype.includes("word"))
            return "document";
        if (mimetype.includes("spreadsheet") || mimetype.includes("excel"))
            return "spreadsheet";
        return "file";
    };

    const getFileTypeColor = (mimetype: string) => {
        const type = getFileTypeFromMimetype(mimetype);
        switch (type) {
            case "image":
                return "bg-green-100 text-green-800";
            case "video":
                return "bg-red-100 text-red-800";
            case "audio":
                return "bg-purple-100 text-purple-800";
            case "pdf":
                return "bg-blue-100 text-blue-800";
            case "document":
                return "bg-yellow-100 text-yellow-800";
            case "spreadsheet":
                return "bg-teal-100 text-teal-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "approved":
                return "bg-green-100 text-green-800";
            case "declined":
                return "bg-red-100 text-red-800";
            case "submitted":
                return "bg-blue-100 text-blue-800";
            case "new":
                return "bg-yellow-100 text-yellow-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const handleViewDocument = (document: DocumentFile) => {
        setSelectedDocument(document);
        setViewerOpen(true);
    };

    const reviewDocument = async (
        documentId: string,
        action: "approve" | "decline",
        reason?: string,
    ) => {
        const response = await fetch(
            `/api/admin/documents/${documentId}/review`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ action, reason }),
                credentials: "include",
            },
        );

        if (!response.ok) {
            const errorBody = await response.json().catch(() => null);
            const message =
                errorBody?.error ?? "Failed to update document status";
            throw new Error(message);
        }
    };

    const handleAcceptDocument = async (documentId: string) => {
        await reviewDocument(documentId, "approve");
        await loadDocuments();
    };

    const handleDeclineDocument = async (
        documentId: string,
        reason: string,
    ) => {
        await reviewDocument(documentId, "decline", reason);
        await loadDocuments();
    };

    const handleDownloadDocument = async (doc: DocumentFile) => {
        try {
            await downloadDocument(doc.id);
        } catch (error) {
            console.error("Download error:", error);
            alert("Failed to download document");
        }
    };

    return (
        <div className="container mx-auto py-6">
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <AnimateText
                            text="Documents"
                            as="h1"
                            className="text-3xl font-bold"
                        />
                        <AnimateText
                            text="View and manage student document submissions"
                            as="p"
                            className="text-muted-foreground"
                            delay={0.1}
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={loadDocuments}
                        disabled={loading}
                    >
                        <RefreshCw
                            className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Document Submissions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-16 bg-gray-200 rounded-lg"></div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-8">
                            <p className="text-red-600 mb-4">{error}</p>
                            <Button onClick={loadDocuments}>Try Again</Button>
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="text-center py-8">
                            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-muted-foreground mb-4">
                                No document submissions found.
                            </p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Uploaded At</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {documents.map((doc) => (
                                    <TableRow key={doc.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                <span>
                                                    {doc.student.firstName}{" "}
                                                    {doc.student.lastName}
                                                </span>
                                                {doc.student.email && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {doc.student.email}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm font-medium text-muted-foreground">
                                                {doc.documentType}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getStatusColor(
                                                    doc.status,
                                                )}
                                            >
                                                {doc.status.toUpperCase()}
                                            </Badge>
                                            {doc.declinedReason && (
                                                <div className="text-xs text-red-600 mt-1">
                                                    {doc.declinedReason}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                <Calendar className="h-4 w-4" />
                                                {formatDate(doc.uploadedAt)}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleViewDocument(doc)
                                                    }
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleDownloadDocument(
                                                            doc,
                                                        )
                                                    }
                                                >
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <DocumentViewerDialog
                document={selectedDocument}
                open={viewerOpen}
                onOpenChange={setViewerOpen}
                onAccept={handleAcceptDocument}
                onDecline={handleDeclineDocument}
            />
        </div>
    );
}
