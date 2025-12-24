"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Plus } from "lucide-react";
import { FormField, FormSection } from "@/types/form";
import { createForm, updateForm } from "@/lib/api/forms";
import { FormMetadataEditor } from "./metadata-editor";
import { FormSectionEditor } from "./section-editor";
import { FormData } from "@/types/form";

interface FormCreatorProps {
  onFormCreated?: () => void;
  onFormUpdated?: () => void;
  initialForm?: { id: string; formType: string; formData: FormData };
  mode?: "create" | "edit";
}

export function FormCreator({
  onFormCreated,
  onFormUpdated,
  initialForm,
  mode = "create",
}: FormCreatorProps = {}) {
  const [formType, setFormType] = useState(initialForm?.formType ?? "");
  const [formTitle, setFormTitle] = useState(initialForm?.formData.title ?? "");
  const [formTitleJa, setFormTitleJa] = useState(initialForm?.formData.titleJa ?? "");
  const [formDescription, setFormDescription] = useState(
    initialForm?.formData.description ?? ""
  );
  const [formDescriptionJa, setFormDescriptionJa] = useState(
    initialForm?.formData.descriptionJa ?? ""
  );
  const [sections, setSections] = useState<FormSection[]>(initialForm?.formData.sections ?? []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialForm) {
      setFormType(initialForm.formType);
      setFormTitle(initialForm.formData.title ?? "");
      setFormTitleJa(initialForm.formData.titleJa ?? "");
      setFormDescription(initialForm.formData.description ?? "");
      setFormDescriptionJa(initialForm.formData.descriptionJa ?? "");
      setSections(initialForm.formData.sections ?? []);
    }
  }, [initialForm]);

  const addField = (sectionIndex: number) => {
    const newField: FormField = {
      id: crypto.randomUUID(),
      title: "",
      subtitle: "",
      label: "",
      type: "shortanswer",
    };

    const newSections = [...sections];
    newSections[sectionIndex].fields.push(newField);
    setSections(newSections);
  };

  const addSection = () => {
    const newSection: FormSection = {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      fields: [],
    };
    setSections([...sections, newSection]);
  };

  const updateField = (
    sectionIndex: number,
    fieldIndex: number,
    updates: Partial<FormField>,
  ) => {
    const newSections = [...sections];
    newSections[sectionIndex].fields[fieldIndex] = {
      ...newSections[sectionIndex].fields[fieldIndex],
      ...updates,
    };
    setSections(newSections);
  };

  const updateSection = (
    sectionIndex: number,
    updates: Partial<FormSection>,
  ) => {
    const newSections = [...sections];
    newSections[sectionIndex] = {
      ...newSections[sectionIndex],
      ...updates,
    };
    setSections(newSections);
  };

  const removeField = (sectionIndex: number, fieldIndex: number) => {
    const newSections = [...sections];
    newSections[sectionIndex].fields.splice(fieldIndex, 1);
    setSections(newSections);
  };

  const removeSection = (sectionIndex: number) => {
    const newSections = sections.filter((_, i) => i !== sectionIndex);
    setSections(newSections);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (!formType || !formTitle) {
        setError("Form type and title are required");
        return;
      }

      const payload = {
        formType,
        formData: {
          title: formTitle,
          titleJa: formTitleJa,
          description: formDescription,
          descriptionJa: formDescriptionJa,
          sections,
        },
      };

      if (mode === "edit" && initialForm) {
        await updateForm(initialForm.id, payload);
        onFormUpdated?.();
        alert("Form updated successfully!");
      } else {
        await createForm(payload);

        // Reset form on success
        resetForm();
        alert("Form created successfully!");

        // Call callback if provided
        onFormCreated?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    if (mode === "edit" && initialForm) {
      setFormType(initialForm.formType);
      setFormTitle(initialForm.formData.title ?? "");
      setFormTitleJa(initialForm.formData.titleJa ?? "");
      setFormDescription(initialForm.formData.description ?? "");
      setFormDescriptionJa(initialForm.formData.descriptionJa ?? "");
      setSections(initialForm.formData.sections ?? []);
    } else {
      setFormType("");
      setFormTitle("");
      setFormTitleJa("");
      setFormDescription("");
      setFormDescriptionJa("");
      setSections([]);
    }
    setError(null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 w-full"
    >
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        {/* Form Type and Metadata */}
        <FormMetadataEditor
          formType={formType}
          formTitle={formTitle}
          formTitleJa={formTitleJa}
          formDescription={formDescription}
          formDescriptionJa={formDescriptionJa}
          onFormTypeChange={setFormType}
          onFormTitleChange={setFormTitle}
          onFormTitleJaChange={setFormTitleJa}
          onFormDescriptionChange={setFormDescription}
          onFormDescriptionJaChange={setFormDescriptionJa}
        />

        {/* Sections */}
        <div className="space-y-4">
          {sections.map((section, sectionIndex) => (
            <FormSectionEditor
              key={section.id}
              section={section}
              sectionIndex={sectionIndex}
              onUpdateSection={updateSection}
              onUpdateField={updateField}
              onAddField={addField}
              onRemoveField={removeField}
              onRemoveSection={removeSection}
            />
          ))}
        </div>

        {/* Add Section Button */}
        <Button
          type="button"
          variant="outline"
          onClick={addSection}
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Section
        </Button>

        {/* Submit Button */}
        <div className="flex gap-3">
          <Button type="submit" disabled={isSubmitting} className="flex-1">
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {mode === "edit" ? "Saving..." : "Creating Form..."}
              </span>
            ) : mode === "edit" ? (
              "Save Changes"
            ) : (
              "Create Form"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={resetForm}
            disabled={isSubmitting}
          >
            Clear
          </Button>
        </div>
      </form>
    );
  }
