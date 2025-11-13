import { CreateFormRequest, CreateFormResponse } from "@/types/form";

export async function createForm(data: CreateFormRequest): Promise<CreateFormResponse> {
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
