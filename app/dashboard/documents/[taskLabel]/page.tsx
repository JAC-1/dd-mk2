"use client";

import { DocumentRequirements } from "@/components/documents/document-requirements";
import { DocumentUploader } from "@/components/documents/document-uploader";
import { AnimateText } from "@/components/ui/animate-text";
import { Button } from "@/components/ui/button";
import { getDocumentTypeByTaskLabel } from "@/lib/document-types";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DocumentPageProps {
  params: Promise<{ taskLabel: string }>;
}

export default function DocumentPage({ params }: DocumentPageProps) {
  const [taskLabel, setTaskLabel] = useState<string>("");
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    const resolveParams = async () => {
      const resolved = await params;
      const resolvedTaskLabel = resolved.taskLabel;
      const docConfig = getDocumentTypeByTaskLabel(resolvedTaskLabel);

      setTaskLabel(resolvedTaskLabel);
      setConfig(docConfig);
    };

    resolveParams();
  }, [params]);

  if (!config) {
    return <div>Loading...</div>;
  }

  const handleUploadComplete = () => {
    // In a real app, this would update the document status
    // For now, we'll just show a success message
    console.log(`Upload completed for ${taskLabel}`);
  };

  return (
    <div className="container mx-auto py-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/dashboard/documents">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            書類一覧に戻る
          </Button>
        </Link>
      </div>

      {/* Page Header */}
      <div className="mb-8">
        <AnimateText>
          <h1 className="text-3xl font-bold mb-2">{config.title}</h1>
        </AnimateText>
        <AnimateText delay={0.08}>
          <p className="text-muted-foreground">
            {config.uploadType === 'multiple'
              ? `${config.minFiles}-${config.maxFiles}枚の写真をアップロードしてください`
              : '書類をアップロードしてください'
            }
          </p>
        </AnimateText>
      </div>

      <div className="space-y-8">
        {/* Document Requirements */}
        <DocumentRequirements config={config} />

        {/* Document Uploader */}
        <DocumentUploader
          config={config}
          onUploadComplete={handleUploadComplete}
        />
      </div>
    </div>
  );
}
