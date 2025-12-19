"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  Clock,
  Upload,
} from "lucide-react";
import Link from "next/link";
import type { DocumentTypeGroup } from "@/lib/api/documents";
import type { DocumentTypeConfig } from "@/lib/document-types";

interface ExpandableDocumentRowProps {
  config: DocumentTypeConfig;
  group: DocumentTypeGroup;
}

function getStatusColors(status: string) {
  switch (status) {
    case "approved":
      return {
        badge:
          "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border-emerald-200/70",
        icon: "text-emerald-600 dark:text-emerald-300",
        progress: "bg-emerald-500",
      };
    case "submitted":
      return {
        badge:
          "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200 border-sky-200/70",
        icon: "text-sky-600 dark:text-sky-300",
        progress: "bg-sky-500",
      };
    case "declined":
      return {
        badge:
          "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200 border-rose-200/70",
        icon: "text-rose-600 dark:text-rose-300",
        progress: "bg-rose-500",
      };
    case "in_progress":
      return {
        badge:
          "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200 border-amber-200/70",
        icon: "text-amber-600 dark:text-amber-300",
        progress: "bg-amber-500",
      };
    default:
      return {
        badge:
          "bg-slate-100 text-slate-800 dark:bg-slate-900/60 dark:text-slate-200 border-slate-200/70",
        icon: "text-slate-500 dark:text-slate-300",
        progress: "bg-slate-400",
      };
  }
}

function getStatusIcon(status: string, className: string) {
  switch (status) {
    case "approved":
      return <CheckCircle className={`h-4 w-4 ${className}`} />;
    case "submitted":
      return <Clock className={`h-4 w-4 ${className}`} />;
    case "declined":
      return <AlertCircle className={`h-4 w-4 ${className}`} />;
    default:
      return <Upload className={`h-4 w-4 ${className}`} />;
  }
}

function getStatusText(status: string) {
  switch (status) {
    case "not_started":
      return "未開始";
    case "in_progress":
      return "進行中";
    case "submitted":
      return "提出済み";
    case "approved":
      return "承認済み";
    case "declined":
      return "却下";
    default:
      return status;
  }
}

function getActionButton(config: DocumentTypeConfig, group: DocumentTypeGroup) {
  const status = group.aggregateStatus;

  switch (status) {
    case "not_started":
      return (
        <Button asChild>
          <Link href={`/dashboard/documents/${config.taskLabel}`}>
            <Upload className="h-4 w-4 mr-2" />
            アップロード開始
          </Link>
        </Button>
      );
    case "in_progress":
      return (
        <Button asChild>
          <Link href={`/dashboard/documents/${config.taskLabel}`}>
            <Upload className="h-4 w-4 mr-2" />
            アップロード続行
          </Link>
        </Button>
      );
    case "submitted":
      return (
        <Button asChild variant="outline">
          <Link href={`/dashboard/documents/${config.taskLabel}`}>
            <Clock className="h-4 w-4 mr-2" />
            審査中
          </Link>
        </Button>
      );
    case "declined":
      return (
        <Button asChild>
          <Link href={`/dashboard/documents/${config.taskLabel}`}>
            <Upload className="h-4 w-4 mr-2" />
            再アップロード
          </Link>
        </Button>
      );
    case "approved":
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
}

export function ExpandableDocumentRow({
  config,
  group,
}: ExpandableDocumentRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const isMultiple = config.uploadType === "multiple";
  const hasMultipleFiles = isMultiple && group.files.length > 0;

  const requiredFiles = group.requiredCount;
  const uploadedFiles = group.uploadedCount;
  const progressValue =
    requiredFiles > 0 ? Math.min(100, (uploadedFiles / requiredFiles) * 100) : 0;

  const statusValue = group.aggregateStatus;
  const colors = getStatusColors(statusValue);

  return (
    <>
      <TableRow>
        <TableCell>
          {hasMultipleFiles ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <ChevronRight
                className={`h-4 w-4 transition-transform duration-200 ${
                  isExpanded ? "rotate-90" : ""
                }`}
              />
            </Button>
          ) : null}
        </TableCell>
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
          <Badge variant="outline" className={`gap-1 border ${colors.badge}`}>
            {getStatusIcon(statusValue, colors.icon)}
            <span>{getStatusText(statusValue)}</span>
          </Badge>
        </TableCell>
        <TableCell className="hidden md:table-cell">
          <div className="min-w-[140px] space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {uploadedFiles}/{requiredFiles}
                {isMultiple ? "枚" : ""}
              </span>
              <span>{Math.round(progressValue)}%</span>
            </div>
            <Progress
              value={progressValue}
              indicatorClassName={colors.progress}
            />
          </div>
        </TableCell>
        <TableCell className="text-right">
          {getActionButton(config, group)}
        </TableCell>
      </TableRow>

      {/* Expandable file rows for multiple files */}
      {hasMultipleFiles && isExpanded && (
        <TableRow>
          <TableCell colSpan={6} className="p-0">
            <div className="bg-muted/30 px-4 py-3 border-t">
              <div className="ml-12 space-y-2">
                {group.files.map((file, index) => {
                  const fileColors = getStatusColors(file.status);
                  const fileName =
                    file.metadata?.originalName || `ファイル ${index + 1}`;
                  const uploadDate = new Date(file.uploadedAt).toLocaleDateString(
                    "ja-JP"
                  );

                  return (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 bg-background rounded-md border-l-2 border-l-muted-foreground/20"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">
                            {fileName}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            アップロード日: {uploadDate}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Badge
                            variant="outline"
                            className={`gap-1 border text-xs ${fileColors.badge}`}
                          >
                            {getStatusIcon(file.status, fileColors.icon)}
                            <span>{getStatusText(file.status)}</span>
                          </Badge>
                        </div>
                      </div>

                      {file.status === "declined" && file.declinedReason && (
                        <div className="ml-4 max-w-xs">
                          <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 rounded border border-rose-200 dark:border-rose-800">
                            <span className="font-semibold">却下理由: </span>
                            {file.declinedReason}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
