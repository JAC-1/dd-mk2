"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { DocumentFile } from "@/lib/api/documents";
import { Check, X as DeclineIcon, FileText, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fetchSystemEncryptionKey, decryptFile } from "@/lib/encryption/crypto";

interface DocumentViewerDialogProps {
    document: DocumentFile | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAccept: (documentId: string) => Promise<void>;
    onDecline: (documentId: string, reason: string) => Promise<void>;
}

export function DocumentViewerDialog({
    document,
    open,
    onOpenChange,
    onAccept,
    onDecline,
}: DocumentViewerDialogProps) {
    const [declineReason, setDeclineReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [documentUrl, setDocumentUrl] = useState<string>("");
    const iframeRef = useRef<HTMLIFrameElement>(null);

    // Load document when modal opens
    useEffect(() => {
        if (open && document?.id) {
            loadDocument();
        }

        // Cleanup on unmount or close
        return () => {
            if (documentUrl.startsWith("blob:")) {
                URL.revokeObjectURL(documentUrl);
            }
            setDocumentUrl("");
        };
    }, [open, document?.id]);

    const loadDocument = async () => {
        if (!document?.id) return;

        try {
            setLoading(true);

            const response = await fetch(`/api/documents/${document.id}/view`);

            if (!response.ok) {
                throw new Error("Failed to load document");
            }

            const { signedUrl, metadata } = await response.json();

            // Check if document is encrypted
            const isEncrypted = metadata?.isEncrypted === true;

            if (!isEncrypted) {
                // Unencrypted: display directly
                setDocumentUrl(signedUrl);
                return;
            }

            // Encrypted: fetch, decrypt, and display
            const encryptionKey = await fetchSystemEncryptionKey();

            // Download encrypted blob
            const blobResponse = await fetch(signedUrl);
            const encryptedBlob = await blobResponse.arrayBuffer();

            // Extract IV (first 12 bytes) and encrypted data
            const iv = new Uint8Array(encryptedBlob.slice(0, 12));
            const encryptedData = encryptedBlob.slice(12);

            // Decrypt
            const decryptedBuffer = await decryptFile(encryptedData, iv, encryptionKey);

            // Create Blob URL for display
            const decryptedBlob = new Blob([decryptedBuffer], { type: metadata.mimeType });
            const blobUrl = URL.createObjectURL(decryptedBlob);

            setDocumentUrl(blobUrl);
        } catch (error) {
            console.error("Error loading document:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setDocumentUrl("");
        setDeclineReason("");
        onOpenChange(false);
    };

    const handleAccept = async () => {
        if (!document || actionLoading) {
            return;
        }

        setActionLoading(true);
        try {
            await onAccept(document.id);
            handleClose();
        } catch (error) {
            console.error("Error accepting document:", error);
            alert("Failed to accept document. Please try again.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleDecline = async () => {
        if (!document || actionLoading || !declineReason.trim()) {
            return;
        }

        setActionLoading(true);
        try {
            await onDecline(document.id, declineReason.trim());
            handleClose();
        } catch (error) {
            console.error("Error declining document:", error);
            alert("Failed to decline document. Please try again.");
        } finally {
            setActionLoading(false);
        }
    };

    const isValidFileType = (document: DocumentFile) => {
        // For encrypted files, check the original MIME type from metadata
        const metadata = document.encryptedMetadata as any;
        if (metadata?.isEncrypted && metadata?.mimeType) {
            const mimeType = metadata.mimeType.toLowerCase();
            return mimeType.includes('pdf') || mimeType.includes('png') ||
                   mimeType.includes('jpg') || mimeType.includes('jpeg') ||
                   mimeType.includes('image');
        }

        // For unencrypted files, check the blob path extension
        const extension = document.blobPath.toLowerCase().split(".").pop();
        return ["pdf", "png", "jpg", "jpeg"].includes(extension || "");
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-w-[95vw] md:max-w-[90vw] lg:max-w-[85vw] max-h-[95vh] w-full min-h-[70vh] md:min-h-[80vh] flex flex-col"
                onEscapeKeyDown={handleClose}
                onPointerDownOutside={handleClose}
            >
                <DialogHeader className="p-4 border-b flex-shrink-0">
                    <div className="flex items-center justify-between">
                        <FileText className="h-5 w-5" />
                            <DialogTitle className="text-lg font-semibold truncate ml-2">
                                {document
                                    ? `${document.documentType} - ${document.student.firstName} ${document.student.lastName}`
                                    : "Document Viewer"}
                            </DialogTitle>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleClose}
                            className="h-8 w-8 p-0 flex-shrink-0"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </DialogHeader>

                <div className="flex-1 p-2 md:p-4 overflow-y-auto min-h-0">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-2 md:gap-4 lg:gap-6 min-h-[50vh] md:min-h-[60vh] lg:min-h-[65vh] h-full auto-rows-fr">
                        {/* Document Viewer */}
                        <div className="lg:col-span-3 bg-muted rounded-lg overflow-hidden border min-h-[300px] md:min-h-[400px] lg:min-h-[500px]">
                            {loading && (
                                <div className="flex items-center justify-center h-full min-h-[200px]">
                                    <div className="text-center">
                                        <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-600 rounded-full mb-2"></div>
                                        <p className="text-sm text-gray-600">
                                            Loading document...
                                        </p>
                                    </div>
                                </div>
                            )}

                            {!loading && document && (
                                <>
                                    {!isValidFileType(document) ? (
                                        <div className="flex items-center justify-center h-full text-center p-8 min-h-[200px]">
                                            <div>
                                                <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                                                <p className="text-lg font-medium mb-2">
                                                    Unsupported File Type
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    Only PNG, JPEG, and PDF
                                                    files can be viewed in the
                                                    browser.
                                                </p>
                                            </div>
                                        </div>
                                    ) : documentUrl ? (
                                        <iframe
                                            ref={iframeRef}
                                            src={documentUrl}
                                            className="w-full h-full"
                                            title="Document Viewer"
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-center p-8 min-h-[200px]">
                                            <p className="text-gray-600">
                                                Failed to load document
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        {/* Actions Panel */}
                        <div className="lg:col-span-1 flex flex-col gap-2 md:gap-4">
                            <Card className="h-fit">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base md:text-lg">
                                        Document Review
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 md:space-y-6">
                                    {document && (
                                        <div className="space-y-4">
                                            {/* Student Information Group */}
                                            <div className="pb-3 border-b border-border/50">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                                                    <span className="text-sm font-semibold text-foreground uppercase tracking-wide">
                                                        Student Information
                                                    </span>
                                                </div>
                                                <div className="ml-4 space-y-1">
                                                    <p className="text-sm font-medium">
                                                        {document.student.firstName}{" "}
                                                        {document.student.lastName}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {document.student.email}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Document Information Group */}
                                            <div className="pb-3 border-b border-border/50">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                                                    <span className="text-sm font-semibold text-foreground uppercase tracking-wide">
                                                        Document Details
                                                    </span>
                                                </div>
                                                <div className="ml-4 space-y-3">
                                                    <div>
                                                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                                            Type
                                                        </span>
                                                        <p className="text-sm font-medium mt-1">
                                                            {document.documentType}
                                                        </p>
                                                    </div>
                                                    <div className="pt-2">
                                                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-2">
                                                            Status
                                                        </span>
                                                        <Badge
                                                            className={
                                                                document.status ===
                                                                "approved"
                                                                    ? "bg-green-100 text-green-800 border-green-200"
                                                                    : document.status ===
                                                                        "declined"
                                                                      ? "bg-red-100 text-red-800 border-red-200"
                                                                      : document.status ===
                                                                          "submitted"
                                                                        ? "bg-blue-100 text-blue-800 border-blue-200"
                                                                        : "bg-yellow-100 text-yellow-800 border-yellow-200"
                                                            }
                                                        >
                                                            {document.status.toUpperCase()}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Decline Reason Input */}
                                    <div>
                                        <Label
                                            htmlFor="decline-reason"
                                            className="text-sm font-medium"
                                        >
                                            Decline Reason *
                                        </Label>
                                        <Textarea
                                            id="decline-reason"
                                            value={declineReason}
                                            onChange={(e) =>
                                                setDeclineReason(e.target.value)
                                            }
                                            placeholder="Reason for declining this document..."
                                            rows={3}
                                            className="mt-1"
                                        />
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col gap-2 pt-2 md:pt-4">
                                        <Button
                                            onClick={handleAccept}
                                            className="w-full text-sm md:text-base h-9 md:h-10"
                                            variant="default"
                                            disabled={actionLoading}
                                        >
                                            <Check className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                                            Accept Document
                                        </Button>
                                        <Button
                                            onClick={handleDecline}
                                            disabled={actionLoading || !declineReason.trim()}
                                            variant="destructive"
                                            className="w-full text-sm md:text-base h-9 md:h-10"
                                        >
                                            <DeclineIcon className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                                            Decline Document
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
