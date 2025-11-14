export interface DocumentFile {
  id: string;
  studentId: string;
  documentType: string;
  blobPath: string;
  encryptionKeyId: string | null;
  uploadedBy: string | null;
  uploadedAt: string;
  status: 'new' | 'submitted' | 'approved' | 'declined';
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

export async function fetchDocuments(): Promise<{
  documents: DocumentFile[];
}> {
  const response = await fetch('/api/admin/documents', {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch documents');
  }

  return response.json();
}
