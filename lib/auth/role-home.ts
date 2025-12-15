export type AppUserRole = "admin" | "student" | "teacher" | "parent" | string;

export function getRoleHomePath(role: AppUserRole | null | undefined) {
  switch (role) {
    case "admin":
      return "/admin-dashboard";
    case "student":
      return "/dashboard";
    default:
      return "/protected";
  }
}
