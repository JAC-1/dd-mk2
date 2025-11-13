import { relations } from "drizzle-orm/relations";
import { classes, students, programs, forms, formSubmissions, documents } from "./schema";

export const studentsRelations = relations(students, ({one, many}) => ({
	class: one(classes, {
		fields: [students.classId],
		references: [classes.id]
	}),
	program: one(programs, {
		fields: [students.programId],
		references: [programs.id]
	}),
	formSubmissions: many(formSubmissions),
	documents: many(documents),
}));

export const classesRelations = relations(classes, ({many}) => ({
	students: many(students),
}));

export const programsRelations = relations(programs, ({many}) => ({
	students: many(students),
}));

export const formSubmissionsRelations = relations(formSubmissions, ({one}) => ({
	form: one(forms, {
		fields: [formSubmissions.formId],
		references: [forms.id]
	}),
	student: one(students, {
		fields: [formSubmissions.studentId],
		references: [students.id]
	}),
}));

export const formsRelations = relations(forms, ({many}) => ({
	formSubmissions: many(formSubmissions),
}));

export const documentsRelations = relations(documents, ({one}) => ({
	student: one(students, {
		fields: [documents.studentId],
		references: [students.id]
	}),
}));
