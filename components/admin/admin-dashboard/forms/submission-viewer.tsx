"use client";

import { useEffect, useState } from "react";
import { fetchSystemEncryptionKey, decryptJSON } from "@/lib/encryption/crypto";

interface SubmissionViewerProps {
  submission: {
    formData: Record<string, any>;
    encryptionKeyId: string | null;
    encryptedMetadata: Record<string, any> | null;
  };
  formDefinition: any; // Form schema for rendering
}

export function SubmissionViewer({ submission, formDefinition }: SubmissionViewerProps) {
  const [decryptedData, setDecryptedData] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSubmission = async () => {
      try {
        const isEncrypted = submission.encryptedMetadata?.isEncrypted === true;

        if (!isEncrypted) {
          // Unencrypted submission - use directly
          setDecryptedData(submission.formData);
          return;
        }

        // Decrypt encrypted submission
        const encryptionKey = await fetchSystemEncryptionKey();
        const { encrypted, iv } = submission.formData;
        const decrypted = await decryptJSON(encrypted, iv, encryptionKey);

        setDecryptedData(decrypted);
      } catch (err) {
        console.error("Decryption error:", err);
        setError("Failed to decrypt submission");
      } finally {
        setLoading(false);
      }
    };

    loadSubmission();
  }, [submission]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin inline-block w-6 h-6 border-3 border-current border-t-transparent rounded-full mb-2"></div>
          <p className="text-sm text-gray-600">Decrypting submission...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-800">{error}</p>
      </div>
    );
  }

  if (!decryptedData) {
    return <div className="text-gray-600">No submission data available</div>;
  }

  return (
    <div className="space-y-4">
      {Object.entries(decryptedData).map(([fieldId, value]) => {
        const field = formDefinition?.sections
          ?.flatMap((s: any) => s.fields)
          ?.find((f: any) => f.id === fieldId);

        const displayLabel = field?.titleJa || field?.title || fieldId;
        const displayValue = Array.isArray(value) ? value.join(", ") : String(value || "");

        return (
          <div key={fieldId} className="border-b pb-3 last:border-b-0">
            <p className="text-sm font-medium text-gray-700">{displayLabel}</p>
            <p className="text-sm text-gray-600 mt-1">{displayValue || "—"}</p>
          </div>
        );
      })}
    </div>
  );
}
