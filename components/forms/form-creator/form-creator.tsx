"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { FormField, FormSection } from "@/types/form";
import { createForm } from "@/lib/api/forms";
import { FormMetadataEditor } from "./metadata-editor";
import { FormSectionEditor } from "./section-editor";
import { JsonPreview } from "./json-preview";

interface FormCreatorProps {
  onFormCreated?: () => void;
}

export function FormCreator({ onFormCreated }: FormCreatorProps = {}) {
  const [formType, setFormType] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formTitleJa, setFormTitleJa] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formDescriptionJa, setFormDescriptionJa] = useState("");
  const [sections, setSections] = useState<FormSection[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formPreview = {
    title: formTitle,
    titleJa: formTitleJa || undefined,
    description: formDescription,
    descriptionJa: formDescriptionJa || undefined,
    sections,
  };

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

      await createForm({
        formType,
        formData: {
          title: formTitle,
          description: formDescription,
          sections,
        },
      });

      // Reset form on success
      setFormType("");
      setFormTitle("");
      setFormDescription("");
      setSections([]);
      alert("Form created successfully!");

      // Call callback if provided
      onFormCreated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormType("");
    setFormTitle("");
    setFormTitleJa("");
    setFormDescription("");
    setFormDescriptionJa("");
    setSections([]);
    setError(null);
  };

  return (
    <div className="flex gap-6 w-full">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 w-full max-w-4xl flex-1"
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
            {isSubmitting ? "Creating Form..." : "Create Form"}
          </Button>
          <Button type="button" variant="outline" onClick={resetForm}>
            Clear
          </Button>
        </div>
      </form>

      {/* JSON Preview Panel */}
      <JsonPreview formData={formPreview} />
    </div>
  );
}
