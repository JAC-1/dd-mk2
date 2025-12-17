import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DocumentTypeConfig, formatFileSize } from "@/lib/document-types";
import { Download, FileText, Upload } from "lucide-react";

interface DocumentRequirementsProps {
  config: DocumentTypeConfig;
}

export function DocumentRequirements({ config }: DocumentRequirementsProps) {
  const getFileIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'heic':
        return '🖼️';
      default:
        return '📎';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {config.uploadType === 'multiple' ? <Upload className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          {config.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Description */}
        <div>
          <h4 className="font-semibold mb-2">説明:</h4>
          <div className="space-y-2">
            {config.description.map((line, index) => (
              <p key={index} className="text-sm text-muted-foreground">
                {line}
              </p>
            ))}
          </div>
        </div>

        {/* Requirements */}
        <div>
          <h4 className="font-semibold mb-2">要件:</h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• 許可される形式: {config.allowedFormats.map(format => (
              <Badge key={format} variant="secondary" className="ml-1">
                {getFileIcon(format)} {format.toUpperCase()}
              </Badge>
            ))}</li>
            <li>• 最大ファイルサイズ: {formatFileSize(config.maxFileSize)}</li>
            {config.uploadType === 'multiple' && (
              <>
                <li>• 最小ファイル数: {config.minFiles}枚</li>
                <li>• 最大ファイル数: {config.maxFiles}枚</li>
              </>
            )}
            <li>• 必須: {config.required ? 'はい' : 'いいえ'}</li>
          </ul>
        </div>

        {/* Template Download */}
        {config.hasTemplate && config.templatePath && (
          <div>
            <h4 className="font-semibold mb-2">テンプレート:</h4>
            <Button variant="outline" size="sm" asChild>
              <a href={config.templatePath} download target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4 mr-2" />
                テンプレートをダウンロード
              </a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
