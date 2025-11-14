import { db } from '@/app/db';
import { documents, students } from '@/app/db/schema';
import { desc, eq } from 'drizzle-orm';

export interface DocumentDashboardData {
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

export async function getDocumentsDashboard(): Promise<
  DocumentDashboardData[]
> {
  const documentsData = await db
    .select({
      id: documents.id,
      studentId: documents.studentId,
      documentType: documents.documentType,
      blobPath: documents.blobPath,
      encryptionKeyId: documents.encryptionKeyId,
      uploadedBy: documents.uploadedBy,
      uploadedAt: documents.uploadedAt,
      status: documents.status,
      declinedReason: documents.declinedReason,
      createdAt: documents.createdAt,
      updatedAt: documents.updatedAt,
      encryptedMetadata: documents.encryptedMetadata,
      studentFirstName: students.firstName,
      studentLastName: students.lastName,
      studentEmail: students.email,
    })
    .from(documents)
    .leftJoin(students, eq(documents.studentId, students.id))
    .orderBy(desc(documents.uploadedAt));

  return documentsData.map((doc) => ({
    id: doc.id,
    studentId: doc.studentId,
    documentType: doc.documentType,
    blobPath: doc.blobPath,
    encryptionKeyId: doc.encryptionKeyId,
    uploadedBy: doc.uploadedBy,
    uploadedAt: doc.uploadedAt,
    status: doc.status,
    declinedReason: doc.declinedReason,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    encryptedMetadata: doc.encryptedMetadata as Record<string, any>,
    student: {
      firstName: doc.studentFirstName || 'Unknown',
      lastName: doc.studentLastName || 'Student',
      email: doc.studentEmail,
    },
  }));
}
