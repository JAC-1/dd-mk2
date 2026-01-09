"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DocumentTypeConfig, isFileValid } from "@/lib/document-types";
import { UploadFile } from "@/types/document";
import { CheckCircle, Upload } from "lucide-react";
import { useCallback, useState } from "react";
import { FileItem } from "./file-item";
import { fetchSystemEncryptionKey, encryptFile } from "@/lib/encryption/crypto";

interface DocumentUploaderProps {
  config: DocumentTypeConfig;
  onUploadComplete: () => void;
}

export function DocumentUploader({ config, onUploadComplete }: DocumentUploaderProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const createUploadFile = (file: File): UploadFile => ({
    file,
    id: Math.random().toString(36).substring(7),
    name: file.name,
    size: file.size,
    type: file.type,
    progress: 0,
    status: 'pending'
  });

  const handleFileSelect = useCallback((selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: UploadFile[] = [];
    const validationErrors: string[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const validation = isFileValid(file, config);

      if (validation.valid) {
        newFiles.push(createUploadFile(file));
      } else {
        validationErrors.push(`${file.name}: ${validation.error}`);
      }
    }

    if (validationErrors.length > 0) {
      alert(`File validation errors:\n${validationErrors.join('\n')}`);
    }

    if (config.uploadType === 'single') {
      // For single file uploads, replace existing file
      setFiles(newFiles.slice(0, 1));
    } else {
      // For multiple file uploads, add to existing files (respect limits)
      const currentCount = files.filter(f => f.status !== 'error').length;
      const maxToAdd = (config.maxFiles || 5) - currentCount;
      setFiles(prev => [...prev, ...newFiles.slice(0, maxToAdd)]);
    }
  }, [config, files.length]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  const handleRemoveFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  const uploadFileToServer = useCallback(async (file: UploadFile) => {
    setFiles(prev => prev.map(f =>
      f.id === file.id
        ? { ...f, status: 'uploading' as const, progress: 5, error: undefined }
        : f
    ));

    let progressTimer: ReturnType<typeof setInterval> | null = null;

    const updateProgress = () => {
      setFiles(prev => prev.map(f => {
        if (f.id !== file.id || f.status !== 'uploading') {
          return f;
        }

        const nextProgress = Math.min(f.progress + Math.random() * 10 + 5, 95);
        return { ...f, progress: nextProgress };
      }));
    };

    try {
      progressTimer = setInterval(updateProgress, 300);

      // 1. Fetch encryption key
      const encryptionKey = await fetchSystemEncryptionKey();

      // 2. Read file as ArrayBuffer
      const fileBuffer = await file.file.arrayBuffer();

      // 3. Encrypt file
      const { encryptedData, iv } = await encryptFile(fileBuffer, encryptionKey);

      // 4. Prepend IV to encrypted data
      const combined = new Uint8Array(iv.length + encryptedData.byteLength);
      combined.set(iv, 0);
      combined.set(new Uint8Array(encryptedData), iv.length);
      const encryptedBlob = new Blob([combined]);

      // 5. Upload encrypted blob
      const formData = new FormData();
      formData.append("documentType", config.taskLabel);
      formData.append("file", encryptedBlob, file.file.name);
      formData.append("isEncrypted", "true");
      formData.append("originalMimeType", file.file.type);
      formData.append("originalSize", file.file.size.toString());

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        const message = errorBody?.error || response.statusText || "アップロードに失敗しました";
        throw new Error(message);
      }

      await response.json().catch(() => null);

      setFiles(prev => prev.map(f =>
        f.id === file.id
          ? { ...f, status: 'success' as const, progress: 100 }
          : f
      ));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "アップロードに失敗しました";

      setFiles(prev => prev.map(f =>
        f.id === file.id
          ? { ...f, status: 'error' as const, progress: 0, error: message }
          : f
      ));

      throw error;
    } finally {
      if (progressTimer) {
        clearInterval(progressTimer);
      }
    }
  }, [config.taskLabel]);

  const handleUpload = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) return;

    setIsUploading(true);

    try {
      await Promise.all(pendingFiles.map(uploadFileToServer));
      onUploadComplete();
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const canUpload = files.length > 0 && files.some(f => f.status === 'pending');
  const hasSuccess = files.some(f => f.status === 'success');

  return (
    <Card>
      <CardContent className="p-6">
        {/* Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
        >
          <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-lg font-medium mb-2">
            {config.uploadType === 'multiple'
              ? `ファイルをドラッグ＆ドロップ (${config.minFiles}-${config.maxFiles}枚)`
              : 'ファイルをドラッグ＆ドロップ'
            }
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            または
          </p>
          <Button
            variant="outline"
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.multiple = config.uploadType === 'multiple';
              input.accept = config.allowedFormats.map(f => `.${f}`).join(',');
              input.onchange = (e) => handleFileSelect((e.target as HTMLInputElement).files);
              input.click();
            }}
          >
            ファイルを選択
          </Button>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="font-semibold">
              選択されたファイル ({files.length}
              {config.uploadType === 'multiple' && `/${config.maxFiles}枚`})
            </h4>
            {files.map((file) => (
              <FileItem
                key={file.id}
                file={file}
                onRemove={handleRemoveFile}
              />
            ))}
          </div>
        )}

        {/* Upload Button */}
        {canUpload && (
          <div className="mt-6">
            <Button
              onClick={handleUpload}
              disabled={isUploading}
              className="w-full"
            >
              {isUploading ? 'アップロード中...' : 'アップロード'}
            </Button>
          </div>
        )}

        {/* Success Message */}
        {hasSuccess && files.every(f => f.status === 'success') && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">アップロードが完了しました！</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
