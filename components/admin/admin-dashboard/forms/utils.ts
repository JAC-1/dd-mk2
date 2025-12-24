"use client";

import type { FormData } from "@/types/form";

export interface AdminForm {
    id: string;
    formType: string;
    formData: FormData | string;
    createdAt: string;
}

export function parseFormData(formData: FormData | string): FormData {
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

export function getFormTypeColor(type: string) {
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
}

export function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    });
}
