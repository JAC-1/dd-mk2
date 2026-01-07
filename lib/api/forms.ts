import { CreateFormRequest, CreateFormResponse } from "@/types/form";

export async function createForm(
    data: CreateFormRequest,
): Promise<CreateFormResponse> {
    const response = await fetch("/api/admin/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create form");
    }

    return response.json();
}

export async function fetchForms() {
    const response = await fetch("/api/admin/forms", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch forms");
    }

    return response.json();
}

export async function deleteForm(id: string) {
    const response = await fetch(
        `/api/admin/forms?id=${encodeURIComponent(id)}`,
        {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
        },
    );

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Failed to delete form");
    }

    return response.json();
}

export async function updateForm(
    id: string,
    data: CreateFormRequest,
): Promise<CreateFormResponse> {
    const response = await fetch("/api/admin/forms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, id }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Failed to update form");
    }

    return response.json();
}

export async function fetchFormSubmissions(formId: string) {
    const response = await fetch(`/api/admin/forms/${formId}/submissions`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Failed to fetch form submissions");
    }

    return response.json();
}
