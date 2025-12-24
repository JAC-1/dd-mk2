"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormViewer, FormCreator } from "@/components/forms";
import { parseFormData } from "./utils";
import type { AdminForm } from "./utils";

export function ViewDialog({
    open,
    onOpenChange,
    form,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: AdminForm | null;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Form Preview</DialogTitle>
                </DialogHeader>
                {form && <FormViewer formData={parseFormData(form.formData)} />}
            </DialogContent>
        </Dialog>
    );
}

export function DeleteDialog({
    open,
    onOpenChange,
    target,
    deletingId,
    onConfirm,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    target: AdminForm | null;
    deletingId: string | null;
    onConfirm: () => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete form</DialogTitle>
                    <DialogDescription>
                        This will permanently remove{" "}
                        {target
                            ? parseFormData(target.formData).title || "this form"
                            : "this form"}
                        . This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={!!deletingId}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={!!deletingId}
                    >
                        {deletingId ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function EditDialog({
    open,
    onOpenChange,
    form,
    onSaved,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    form: AdminForm | null;
    onSaved: () => Promise<void>;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit form</DialogTitle>
                    <DialogDescription>
                        Update form details and sections, then save changes.
                    </DialogDescription>
                </DialogHeader>
                {form && (
                    <FormCreator
                        mode="edit"
                        initialForm={{
                            id: form.id,
                            formType: form.formType,
                            formData: parseFormData(form.formData),
                        }}
                        onFormUpdated={onSaved}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
