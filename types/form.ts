export type FormFieldType = "shortanswer" | "checkboxes" | "longanswer" | "dropdown";

export interface FormFieldChoice {
  id: string;
  label: string;
  labelJa?: string;
  value: string;
  [key: string]: any;
}

export interface FormField {
  id: string;
  title: string;
  titleJa?: string;
  subtitle: string;
  subtitleJa?: string;
  label: string;
  type: FormFieldType;
  required?: boolean;
  choices?: FormFieldChoice[];
}

export interface FormSection {
  id: string;
  title: string;
  titleJa?: string;
  description: string;
  descriptionJa?: string;
  fields: FormField[];
}

export interface FormData {
  title: string;
  titleJa?: string;
  description: string;
  descriptionJa?: string;
  sections: FormSection[];
}

export interface CreateFormRequest {
  formType: string;
  formData: FormData;
}

export interface CreateFormResponse {
  success: boolean;
  form: {
    id: string;
    adminId: string;
    formType: string;
    formData: FormData;
    createdAt: string;
    updatedAt: string;
  };
}
