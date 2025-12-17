export interface DocumentSubmission {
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
}

export interface DocumentStatus {
  taskLabel: string;
  status: 'not_started' | 'in_progress' | 'submitted' | 'approved' | 'declined';
  uploadedFiles: number;
  requiredFiles: number;
  lastUploaded?: string;
}

export interface UploadFile {
  file: File;
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}
