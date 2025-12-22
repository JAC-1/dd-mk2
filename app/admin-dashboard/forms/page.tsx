"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormCreator, FormViewer } from "@/components/forms";
import { deleteForm, fetchForms } from "@/lib/api/forms";
import { FileText, Calendar, Eye } from "lucide-react";
import { AnimateText } from "@/components/ui/animate-text";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { FormData } from "@/types/form";

interface Form {
    id: string;
    formType: string;
    formData: FormData | string;
    createdAt: string;
}

function parseFormData(formData: FormData | string): FormData {
    try {
        if (typeof formData === "string") {
            return JSON.parse(formData);
        }
        return formData || ({} as FormData);
    } catch (error) {
        console.error("Error parsing form data", error);
        return {} as FormData;
    }
}
export default function FormsPage() {
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedForm, setSelectedForm] = useState<Form | null>(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Form | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        loadForms();
    }, []);

    const loadForms = async () => {
        try {
            setLoading(true);
            // Commented out as no action´s.tream fixes.
            const response = await fetchForms();
            setForms(response.forms || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to load forms",
            );
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getFormTypeColor = (type: string) => {
        switch (type.toLowerCase()) {
            case "enrollment":
                return "bg-blue-100 text-blue-800";
            case "assessment":
                return "bg-green-100 text-green-800";
            case "feedback":
                return "bg-purple-100 text-purple-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeletingId(deleteTarget.id);
            await deleteForm(deleteTarget.id);
            setForms((prev) =>
                prev.filter((form) => form.id !== deleteTarget.id),
            );
            if (selectedForm?.id === deleteTarget.id) {
                setIsViewDialogOpen(false);
                setSelectedForm(null);
            }
            setIsDeleteDialogOpen(false);
            setDeleteTarget(null);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to delete form",
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="container mx-auto py-6">
            <div className="mb-6">
                <AnimateText
                    text="Forms"
                    as="h1"
                    className="text-3xl font-bold"
                />
                <AnimateText
                    text="Create and manage forms for data collection"
                    as="p"
                    className="text-muted-foreground"
                    delay={0.1}
                />
            </div>

            <Tabs defaultValue="list" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="list">Existing Forms</TabsTrigger>
                    <TabsTrigger value="create">Create New Form</TabsTrigger>
                </TabsList>

                <TabsContent value="list" className="space-y-4">
                    <div className="rounded-lg border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">
                                Your Forms
                            </h3>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={loadForms}
                            >
                                Refresh
                            </Button>
                        </div>

                        {loading ? (
                            <div className="space-y-4">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="animate-pulse">
                                        <div className="h-24 bg-gray-200 rounded-lg"></div>
                                    </div>
                                ))}
                            </div>
                        ) : error ? (
                            <div className="text-center py-8">
                                <p className="text-red-600 mb-4">{error}</p>
                                <Button onClick={loadForms}>Try Again</Button>
                            </div>
                        ) : forms.length === 0 ? (
                            <div className="text-center py-8">
                                <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                                <p className="text-muted-foreground mb-4">
                                    No forms created yet.
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Switch to the "Create New Form" tab to get
                                    started.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {forms.map((form) => (
                                    <Card
                                        key={form.id}
                                        className="hover:shadow-md transition-shadow"
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <CardTitle className="text-base line-clamp-2">
                                                        {
                                                            parseFormData(
                                                                form.formData,
                                                            ).title
                                                        }
                                                    </CardTitle>
                                                    <CardDescription className="mt-1 line-clamp-2">
                                                        {parseFormData(
                                                            form.formData,
                                                        ).description ||
                                                            "No description"}
                                                    </CardDescription>
                                                </div>
                                                <Badge
                                                    className={getFormTypeColor(
                                                        form.formType,
                                                    )}
                                                >
                                                    {form.formType}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pt-0">
                                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-4 w-4" />
                                                    {formatDate(form.createdAt)}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedForm(
                                                                form,
                                                            );
                                                            setIsViewDialogOpen(
                                                                true,
                                                            );
                                                        }}
                                                        disabled={
                                                            deletingId === form.id
                                                        }
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" />
                                                        View
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        onClick={() => {
                                                            setDeleteTarget(form);
                                                            setIsDeleteDialogOpen(
                                                                true,
                                                            );
                                                        }}
                                                        disabled={
                                                            deletingId === form.id
                                                        }
                                                    >
                                                        {deletingId === form.id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="create" className="space-y-4">
                    <div className="rounded-lg border p-6">
                        <h3 className="text-lg font-semibold mb-4">
                            Create New Form
                        </h3>
                        <FormCreator onFormCreated={loadForms} />
                    </div>
                </TabsContent>
            </Tabs>

            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Form Preview</DialogTitle>
                    </DialogHeader>
                    {selectedForm && (
                        <FormViewer
                            formData={parseFormData(selectedForm.formData)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={isDeleteDialogOpen}
                onOpenChange={(open) => {
                    setIsDeleteDialogOpen(open);
                    if (!open) {
                        setDeleteTarget(null);
                        setDeletingId(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete form</DialogTitle>
                        <DialogDescription>
                            This will permanently remove{" "}
                            {deleteTarget
                                ? parseFormData(deleteTarget.formData).title ||
                                  "this form"
                                : "this form"}
                            . This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                            disabled={!!deletingId}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={!!deletingId}
                        >
                            {deletingId ? "Deleting..." : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
