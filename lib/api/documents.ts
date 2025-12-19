export interface DocumentFile {
    id: string;
    studentId: string;
    documentType: string;
    blobPath: string;
    encryptionKeyId: string | null;
    uploadedBy: string | null;
    uploadedAt: string;
    status: "new" | "submitted" | "approved" | "declined";
    declinedReason: string | null;
    createdAt: string;
    updatedAt: string;
    encryptedMetadata: Record<string, any>;
    student: {
        firstName: string;
        lastName: string;
        email: string | null;
    };
}

export interface StudentDocumentFile {
    id: string;
    blobPath: string;
    status: 'new' | 'submitted' | 'approved' | 'declined';
    declinedReason: string | null;
    uploadedAt: string;
    metadata: {
        originalName?: string;
        size?: number;
        mimeType?: string;
    };
}

export interface DocumentTypeGroup {
    taskLabel: string;
    files: StudentDocumentFile[];
    aggregateStatus: 'not_started' | 'in_progress' | 'submitted' | 'approved' | 'declined';
    uploadedCount: number;
    requiredCount: number;
}

export interface StudentDocumentsResponse {
    documents: Record<string, DocumentTypeGroup>;
}

export async function fetchDocuments(): Promise<{
    documents: DocumentFile[];
}> {
    const response = await fetch("/api/admin/documents", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch documents");
    }

    return response.json();
}

export async function viewDocument(documentId: string): Promise<string> {
    const response = await fetch(`/api/documents/${documentId}/view`, {
        method: "GET",
    });

    if (!response.ok) {
        throw new Error("Failed to view document");
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
}

export async function downloadDocument(documentId: string): Promise<void> {
    const response = await fetch(`/api/documents/${documentId}/download`);

    if (!response.ok) {
        throw new Error("Failed to download document");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `document-${documentId}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

export async function fetchStudentDocuments(): Promise<StudentDocumentsResponse> {
    const response = await fetch("/api/students/documents", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch student documents");
    }

    const data = await response.json();
    return data.data; // Extract data from the success response wrapper
}
