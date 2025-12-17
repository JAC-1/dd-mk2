import { AnimateText } from "@/components/ui/animate-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { documentTypes } from "@/lib/document-types";
import { DocumentStatus } from "@/types/document";
import { AlertCircle, ArrowLeft, CheckCircle, Clock, Upload } from "lucide-react";
import Link from "next/link";

type DocumentStatusWithReason = DocumentStatus & { declinedReason?: string };

// Mock data for document status - in real app this would come from API
const mockDocumentStatuses: DocumentStatusWithReason[] = [
  {
    taskLabel: 'Family_Photos',
    status: 'not_started',
    uploadedFiles: 0,
    requiredFiles: 3
  },
  {
    taskLabel: 'Personal_Information_Waiver',
    status: 'submitted',
    uploadedFiles: 1,
    requiredFiles: 1,
    lastUploaded: '2024-01-15'
  },
  {
    taskLabel: 'Study_Abroad_Application',
    status: 'not_started',
    uploadedFiles: 0,
    requiredFiles: 1
  },
  {
    taskLabel: 'Study_Abroad_Agreement',
    status: 'approved',
    uploadedFiles: 1,
    requiredFiles: 1,
    lastUploaded: '2024-01-10'
  },
  {
    taskLabel: 'Why_Study_In_Canada',
    status: 'declined',
    uploadedFiles: 1,
    requiredFiles: 1,
    lastUploaded: '2024-01-12',
    declinedReason: '内容が不十分です。詳細を追加してください。'
  }
];

export default function DocumentsPage() {
  const getDocumentStatus = (taskLabel: string): DocumentStatusWithReason | undefined => {
    return mockDocumentStatuses.find(status => status.taskLabel === taskLabel);
  };

  const getStatusColors = (status: string) => {
    switch (status) {
      case "approved":
        return {
          badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border-emerald-200/70",
          icon: "text-emerald-600 dark:text-emerald-300",
          progress: "bg-emerald-500",
        };
      case "submitted":
        return {
          badge: "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200 border-sky-200/70",
          icon: "text-sky-600 dark:text-sky-300",
          progress: "bg-sky-500",
        };
      case "declined":
        return {
          badge: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200 border-rose-200/70",
          icon: "text-rose-600 dark:text-rose-300",
          progress: "bg-rose-500",
        };
      case "in_progress":
        return {
          badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200 border-amber-200/70",
          icon: "text-amber-600 dark:text-amber-300",
          progress: "bg-amber-500",
        };
      default:
        return {
          badge: "bg-slate-100 text-slate-800 dark:bg-slate-900/60 dark:text-slate-200 border-slate-200/70",
          icon: "text-slate-500 dark:text-slate-300",
          progress: "bg-slate-400",
        };
    }
  };

  const getStatusIcon = (status: string, className: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className={`h-4 w-4 ${className}`} />;
      case 'submitted':
        return <Clock className={`h-4 w-4 ${className}`} />;
      case 'declined':
        return <AlertCircle className={`h-4 w-4 ${className}`} />;
      default:
        return <Upload className={`h-4 w-4 ${className}`} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'not_started':
        return '未開始';
      case 'in_progress':
        return '進行中';
      case 'submitted':
        return '提出済み';
      case 'approved':
        return '承認済み';
      case 'declined':
        return '却下';
      default:
        return status;
    }
  };

  const getActionButton = (config: any, status: DocumentStatus | undefined) => {
    if (!status) {
      return (
        <Button asChild>
          <Link href={`/dashboard/documents/${config.taskLabel}`}>
            <Upload className="h-4 w-4 mr-2" />
            アップロード開始
          </Link>
        </Button>
      );
    }

    switch (status.status) {
      case 'not_started':
        return (
          <Button asChild>
            <Link href={`/dashboard/documents/${config.taskLabel}`}>
              <Upload className="h-4 w-4 mr-2" />
              アップロード開始
            </Link>
          </Button>
        );
      case 'in_progress':
        return (
          <Button asChild>
            <Link href={`/dashboard/documents/${config.taskLabel}`}>
              <Upload className="h-4 w-4 mr-2" />
              アップロード続行
            </Link>
          </Button>
        );
      case 'submitted':
        return (
          <Button asChild variant="outline">
            <Link href={`/dashboard/documents/${config.taskLabel}`}>
              <Clock className="h-4 w-4 mr-2" />
              審査中
            </Link>
          </Button>
        );
      case 'declined':
        return (
          <Button asChild>
            <Link href={`/dashboard/documents/${config.taskLabel}`}>
              <Upload className="h-4 w-4 mr-2" />
              再アップロード
            </Link>
          </Button>
        );
      case 'approved':
        return (
          <Button asChild variant="outline" disabled>
            <span>
              <CheckCircle className="h-4 w-4 mr-2" />
              完了
            </span>
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto py-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" aria-label="Back to dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
      </div>
      <div className="mb-6">
        <AnimateText>
          <h1 className="text-3xl font-bold mb-2">書類提出</h1>
        </AnimateText>
        <AnimateText delay={0.08}>
          <p className="text-muted-foreground">
            留学プログラムに必要な書類をアップロードしてください
          </p>
        </AnimateText>
      </div>

      <Card className="animate-in fade-in-0 slide-in-from-bottom-2 duration-500 delay-100">
        <CardHeader>
          <CardTitle>Document Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>書類</TableHead>
                <TableHead className="hidden md:table-cell">要件</TableHead>
                <TableHead>ステータス</TableHead>
                <TableHead className="hidden lg:table-cell">理由</TableHead>
                <TableHead className="hidden md:table-cell">進捗</TableHead>
                <TableHead className="hidden lg:table-cell">最終</TableHead>
                <TableHead className="text-right w-[180px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documentTypes.map((config) => {
                const status = getDocumentStatus(config.taskLabel);
                const isMultiple = config.uploadType === "multiple";

                const requiredFiles =
                  status?.requiredFiles ??
                  (isMultiple ? (config.minFiles ?? 1) : 1);
                const uploadedFiles = status?.uploadedFiles ?? 0;
                const progressValue =
                  requiredFiles > 0
                    ? Math.min(100, (uploadedFiles / requiredFiles) * 100)
                    : 0;

                const statusValue = status?.status || "not_started";
                const colors = getStatusColors(statusValue);

                return (
                  <TableRow key={config.taskLabel}>
                    <TableCell className="font-medium">
                      <div className="space-y-1">
                        <div>{config.title}</div>
                        <div className="text-xs text-muted-foreground md:hidden">
                          {isMultiple
                            ? `写真 ${config.minFiles}-${config.maxFiles}枚`
                            : "ファイル 1つ"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {isMultiple
                        ? `写真 ${config.minFiles}-${config.maxFiles}枚`
                        : "ファイル 1つ"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`gap-1 border ${colors.badge}`}
                      >
                        {getStatusIcon(statusValue, colors.icon)}
                        <span>{getStatusText(statusValue)}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {statusValue === "declined"
                        ? status?.declinedReason || "再提出してください"
                        : "-"}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="min-w-[140px] space-y-2">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{uploadedFiles}/{requiredFiles}{isMultiple ? "枚" : ""}</span>
                          <span>{Math.round(progressValue)}%</span>
                        </div>
                        <Progress value={progressValue} indicatorClassName={colors.progress} />
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {status?.lastUploaded || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {getActionButton(config, status)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
