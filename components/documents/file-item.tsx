import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatFileSize } from "@/lib/document-types";
import { UploadFile } from "@/types/document";
import { AlertCircle, CheckCircle, Loader2, X } from "lucide-react";

interface FileItemProps {
  file: UploadFile;
  onRemove: (id: string) => void;
}

export function FileItem({ file, onRemove }: FileItemProps) {
  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return '🖼️';
    if (mimeType === 'application/pdf') return '📄';
    if (mimeType.includes('document') || mimeType.includes('word')) return '📝';
    return '📎';
  };

  const getStatusIcon = () => {
    switch (file.status) {
      case 'uploading':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getProgressColor = () => {
    switch (file.status) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'uploading':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="border rounded-lg p-3 space-y-2">
      {/* File Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-lg">{getFileIcon(file.type)}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
          </div>
          {getStatusIcon()}
        </div>

        {file.status === 'pending' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(file.id)}
            className="h-6 w-6 p-0"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {/* Progress Bar */}
      {(file.status === 'uploading' || file.status === 'success' || file.status === 'error') && (
        <div className="space-y-1">
          <Progress
            value={file.progress}
            className="h-2"
            // @ts-ignore - Custom className for progress bar
            indicatorClassName={getProgressColor()}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {file.status === 'uploading' && `アップロード中... ${file.progress}%`}
              {file.status === 'success' && 'アップロード完了'}
              {file.status === 'error' && 'アップロード失敗'}
            </span>
            {file.status === 'uploading' && `${file.progress}%`}
          </div>
        </div>
      )}

      {/* Error Message */}
      {file.status === 'error' && file.error && (
        <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
          {file.error}
        </div>
      )}
    </div>
  );
}
