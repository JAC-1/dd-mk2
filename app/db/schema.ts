import { sql } from "drizzle-orm";
import {
  bigint,
  date,
  foreignKey,
  index,
  jsonb,
  pgEnum,
  pgPolicy,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const appPermission = pgEnum("app_permission", [
  "channels.delete",
  "messages.delete",
]);
export const appRole = pgEnum("app_role", ["admin", "moderator"]);
export const permission = pgEnum("permission", [
  "create_class",
  "edit_class",
  "delete_class",
  "view_grades",
  "edit_grades",
  "manage_students",
  "view_documents",
  "upload_documents",
  "manage_users",
  "manage_permissions",
]);
export const permissionType = pgEnum("permission_type", [
  "read:students",
  "write:students",
  "read:forms",
  "write:forms",
  "manage:users",
]);
export const userRole = pgEnum("user_role", [
  "student",
  "teacher",
  "admin",
  "parent",
]);
export const programStatus = pgEnum("program_status", [
  "planning",
  "recruitment",
  "document_submission",
  "in_progress",
  "finished",
]);
export const documentStatus = pgEnum("document_status", [
  "new",
  "submitted",
  "approved",
  "declined",
]);

export const programs = pgTable(
  "programs",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text().notNull(),
    location: text(),
    startDate: date("start_date"),
    endDate: date("end_date"),
    description: text(),
    status: programStatus().default("planning"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_programs_name").using(
      "btree",
      table.name.asc().nullsLast().op("text_ops"),
    ),
  ],
);

export const students = pgTable(
  "students",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    userId: uuid("user_id"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    email: text(),
    programId: uuid("program_id"),
    classId: uuid("class_id"),
    enrolledAt: timestamp("enrolled_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_students_user_id").using(
      "btree",
      table.userId.asc().nullsLast().op("uuid_ops"),
    ),
    index("idx_students_class_id").using(
      "btree",
      table.classId.asc().nullsLast().op("uuid_ops"),
    ),
    index("idx_students_program_id").using(
      "btree",
      table.programId.asc().nullsLast().op("uuid_ops"),
    ),
    foreignKey({
      columns: [table.classId],
      foreignColumns: [classes.id],
      name: "students_class_id_fkey",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.programId],
      foreignColumns: [programs.id],
      name: "students_program_id_fkey",
    }).onDelete("set null"),
    unique("students_email_key").on(table.email),
    unique("students_user_id_key").on(table.userId),
  ],
);

export const documents = pgTable(
  "documents",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    studentId: uuid("student_id").notNull(),
    documentType: text("document_type").notNull(),
    blobPath: text("blob_path").notNull(),
    encryptionKeyId: text("encryption_key_id"),
    uploadedBy: uuid("uploaded_by"),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    status: documentStatus().default("new").notNull(),
    declinedReason: text("declined_reason"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    encryptedMetadata: jsonb("encrypted_metadata").notNull(),
  },
  (table) => [
    index("idx_documents_student_id").using(
      "btree",
      table.studentId.asc().nullsLast().op("uuid_ops"),
    ),
    index("idx_documents_type").using(
      "btree",
      table.documentType.asc().nullsLast().op("text_ops"),
    ),
    index("idx_documents_status").using(
      "btree",
      table.status.asc().nullsLast().op("enum_ops"),
    ),
    foreignKey({
      columns: [table.studentId],
      foreignColumns: [students.id],
      name: "documents_student_id_fkey",
    }).onDelete("cascade"),
  ],
);

export const classes = pgTable(
  "classes",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text().notNull(),
    gradeLevel: text("grade_level"),
    description: text(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_classes_name").using(
      "btree",
      table.name.asc().nullsLast().op("text_ops"),
    ),
  ],
);

export const userRoles = pgTable(
  "user_roles",
  {
    // You can use { mode: "bigint" } if numbers are exceeding js number limitations
    id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({
      name: "user_roles_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 9223372,
      cache: 1,
    }),
    userId: uuid("user_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    role: userRole().default("student").notNull(),
  },
  (table) => [
    index("idx_user_roles_user_id").using(
      "btree",
      table.userId.asc().nullsLast().op("uuid_ops"),
    ),
    unique("user_roles_user_id_key").on(table.userId),
    unique("user_roles_user_id_role_key").on(table.userId, table.role),
    pgPolicy("Allow auth admin to read user roles", {
      as: "permissive",
      for: "select",
      to: ["supabase_auth_admin"],
      using: sql`true`,
    }),
  ],
);

export const rolePermissions = pgTable(
  "role_permissions",
  {
    // You can use { mode: "bigint" } if numbers are exceeding js number limitations
    id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({
      name: "role_permissions_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 92233720,
      cache: 1,
    }),
    permission: permission().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    pgPolicy("Allow auth admin to read role permissions", {
      as: "permissive",
      for: "select",
      to: ["supabase_auth_admin"],
      using: sql`true`,
    }),
  ],
);

export const admin = pgTable(
  "admin",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    email: text().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    userId: uuid("user_id"),
  },
  (table) => [
    index("idx_admin_user_id").using(
      "btree",
      table.userId.asc().nullsLast().op("uuid_ops"),
    ),
    unique("admin_email_key").on(table.email),
    unique("admin_user_id_key").on(table.userId),
  ],
);

export const forms = pgTable(
  "forms",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    adminId: uuid(),
    formType: text("form_type").notNull(),
    formData: jsonb("form_data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_forms_admin_id").using(
      "btree",
      table.adminId.asc().nullsLast().op("uuid_ops"),
    ),
    index("idx_forms_type").using(
      "btree",
      table.formType.asc().nullsLast().op("text_ops"),
    ),
  ],
);

export const formSubmissions = pgTable(
  "form_submissions",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    formId: uuid("form_id").notNull(),
    studentId: uuid("student_id").notNull(),
    formData: jsonb("form_data").notNull(),
    submittedAt: timestamp("submitted_at", {
      withTimezone: true,
      mode: "string",
    })
      .defaultNow()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_form_submissions_form_id").using(
      "btree",
      table.formId.asc().nullsLast().op("uuid_ops"),
    ),
    index("idx_form_submissions_student_id").using(
      "btree",
      table.studentId.asc().nullsLast().op("uuid_ops"),
    ),
    foreignKey({
      columns: [table.formId],
      foreignColumns: [forms.id],
      name: "form_submissions_form_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.studentId],
      foreignColumns: [students.id],
      name: "form_submissions_student_id_fkey",
    }).onDelete("cascade"),
  ],
);
