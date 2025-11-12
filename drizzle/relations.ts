import { relations } from "drizzle-orm/relations";
import {
  classes,
  students,
  programs,
  documents,
  userRoles,
  admin,
  forms,
  formSubmissions,
} from "./schema";

export const studentsRelations = relations(students, ({ one, many }) => ({
  class: one(classes, {
    fields: [students.classId],
    references: [classes.id],
  }),
  program: one(programs, {
    fields: [students.programId],
    references: [programs.id],
  }),
  documents: many(documents),
  formSubmissions: many(formSubmissions),
}));

export const classesRelations = relations(classes, ({ many }) => ({
  students: many(students),
}));

export const programsRelations = relations(programs, ({ many }) => ({
  students: many(students),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  student: one(students, {
    fields: [documents.studentId],
    references: [students.id],
  }),
}));

export const userRolesRelations = relations(userRoles, ({}) => ({}));

export const adminRelations = relations(admin, ({ many }) => ({
  forms: many(forms),
}));

export const formsRelations = relations(forms, ({ one, many }) => ({
  admin: one(admin, {
    fields: [forms.adminId],
    references: [admin.id],
  }),
  formSubmissions: many(formSubmissions),
}));

export const formSubmissionsRelations = relations(
  formSubmissions,
  ({ one }) => ({
    form: one(forms, {
      fields: [formSubmissions.formId],
      references: [forms.id],
    }),
    student: one(students, {
      fields: [formSubmissions.studentId],
      references: [students.id],
    }),
  }),
);
