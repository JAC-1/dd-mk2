import { StudentDashboardData } from "@/app/api/admin/students/services";

export async function fetchStudents(): Promise<{ students: StudentDashboardData[] }> {
  const response = await fetch("/api/admin/students", {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch students");
  }

  return response.json();
}

export interface CreateStudentRequest {
  firstName: string;
  lastName: string;
  email?: string;
  programId?: string;
  classId?: string;
}

export async function createStudent(studentData: CreateStudentRequest) {
  const response = await fetch("/api/admin/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(studentData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create student");
  }

  return response.json();
}
