"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { FormCreator } from "@/components/forms";
import { deleteForm, fetchForms } from "@/lib/api/forms";
import { AnimateText } from "@/components/ui/animate-text";
import { FormList } from "@/components/admin/admin-dashboard/forms/form-list";
import {
    DeleteDialog,
    EditDialog,
    ViewDialog,
} from "@/components/admin/admin-dashboard/forms/form-dialogs";
import type { AdminForm } from "@/components/admin/admin-dashboard/forms/utils";

export default function FormsPage() {
    const [forms, setForms] = useState<AdminForm[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedForm, setSelectedForm] = useState<AdminForm | null>(null);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [editingForm, setEditingForm] = useState<AdminForm | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<AdminForm | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        loadForms();
    }, []);

    const loadForms = async () => {
        try {
            setLoading(true);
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

    const handleEditSaved = async () => {
        await loadForms();
        setIsEditDialogOpen(false);
        setEditingForm(null);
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
                            <h3 className="text-lg font-semibold">Your Forms</h3>
                            <Button variant="outline" size="sm" onClick={loadForms}>
                                Refresh
                            </Button>
                        </div>

                        <FormList
                            loading={loading}
                            error={error}
                            forms={forms}
                            onRefresh={loadForms}
                            onView={(form) => {
                                setSelectedForm(form);
                                setIsViewDialogOpen(true);
                            }}
                            onEdit={(form) => {
                                setEditingForm(form);
                                setIsEditDialogOpen(true);
                            }}
                            onDelete={(form) => {
                                setDeleteTarget(form);
                                setIsDeleteDialogOpen(true);
                            }}
                            deletingId={deletingId}
                        />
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

            <ViewDialog
                open={isViewDialogOpen}
                onOpenChange={setIsViewDialogOpen}
                form={selectedForm}
            />

            <DeleteDialog
                open={isDeleteDialogOpen}
                onOpenChange={(open) => {
                    setIsDeleteDialogOpen(open);
                    if (!open) {
                        setDeleteTarget(null);
                        setDeletingId(null);
                    }
                }}
                target={deleteTarget}
                deletingId={deletingId}
                onConfirm={handleDelete}
            />

            <EditDialog
                open={isEditDialogOpen}
                onOpenChange={(open) => {
                    setIsEditDialogOpen(open);
                    if (!open) {
                        setEditingForm(null);
                    }
                }}
                form={editingForm}
                onSaved={handleEditSaved}
            />
        </div>
    );
}
