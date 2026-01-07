"use client";

import { useRouter } from "next/navigation";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Eye, Loader2, Pencil, Trash2 } from "lucide-react";
import type { AdminForm } from "./utils";
import { getFormTypeColor, parseFormData } from "./utils";
import { FileText } from "lucide-react";

interface FormListProps {
    loading: boolean;
    error: string | null;
    forms: AdminForm[];
    onRefresh: () => void;
    onView: (form: AdminForm) => void;
    onEdit: (form: AdminForm) => void;
    onDelete: (form: AdminForm) => void;
    deletingId: string | null;
}

export function FormList({
    loading,
    error,
    forms,
    onRefresh,
    onView,
    onEdit,
    onDelete,
    deletingId,
}: FormListProps) {
    if (loading) return <LoadingSkeleton />;

    if (error) {
        return (
            <div className="text-center py-8">
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={onRefresh}>Try Again</Button>
            </div>
        );
    }

    if (forms.length === 0) {
        return <EmptyState />;
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {forms.map((form) => (
                <FormCard
                    key={form.id}
                    form={form}
                    onView={onView}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    deleting={deletingId === form.id}
                />
            ))}
        </div>
    );
}

function FormCard({
    form,
    onView,
    onEdit,
    onDelete,
    deleting,
}: {
    form: AdminForm;
    onView: (form: AdminForm) => void;
    onEdit: (form: AdminForm) => void;
    onDelete: (form: AdminForm) => void;
    deleting: boolean;
}) {
    const router = useRouter();
    const data = parseFormData(form.formData);

    const handleCardClick = () => {
        router.push(`/admin-dashboard/forms/${form.id}/submissions`);
    };

    const handleButtonClick = (e: React.MouseEvent, action: () => void) => {
        e.stopPropagation();
        action();
    };

    return (
        <Card
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={handleCardClick}
        >
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <CardTitle className="text-base line-clamp-2">
                            {data.title}
                        </CardTitle>
                        <CardDescription className="mt-1 line-clamp-2">
                            {data.description || "No description"}
                        </CardDescription>
                    </div>
                    <Badge className={getFormTypeColor(form.formType)}>
                        {form.formType}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(form.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                        })}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) =>
                                handleButtonClick(e, () => onView(form))
                            }
                            disabled={deleting}
                        >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) =>
                                handleButtonClick(e, () => onEdit(form))
                            }
                            disabled={deleting}
                        >
                            <Pencil className="h-4 w-4 mr-1" />
                            Edit
                        </Button>
                        <Button
                            variant="destructive"
                            size="icon"
                            onClick={(e) =>
                                handleButtonClick(e, () => onDelete(form))
                            }
                            disabled={deleting}
                            aria-label="Delete form"
                        >
                            {deleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Trash2 className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function LoadingSkeleton() {
    return (
        <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                    <div className="h-24 bg-gray-200 rounded-lg"></div>
                </div>
            ))}
        </div>
    );
}

function EmptyState() {
    return (
        <div className="text-center py-8">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-muted-foreground mb-4">No forms created yet.</p>
            <p className="text-sm text-muted-foreground">
                Switch to the "Create New Form" tab to get started.
            </p>
        </div>
    );
}
