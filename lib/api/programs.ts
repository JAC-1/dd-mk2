import { ProgramDashboardData } from "@/app/api/admin/programs/services";

export async function fetchPrograms(): Promise<{
  programs: ProgramDashboardData[];
}> {
  const response = await fetch("/api/admin/programs", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch programs");
  }

  return response.json();
}

export interface CreateProgramRequest {
  name: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export async function createProgram(programData: CreateProgramRequest) {
  const response = await fetch("/api/admin/programs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(programData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create program");
  }

  return response.json();
}

export interface UpdateProgramRequest {
  id: string;
  name?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export async function updateProgram(programData: UpdateProgramRequest) {
  const response = await fetch(`/api/admin/programs?id=${programData.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: programData.name,
      location: programData.location,
      startDate: programData.startDate,
      endDate: programData.endDate,
      description: programData.description,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update program");
  }

  return response.json();
}
