"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  FormData,
  FormField,
  FormFieldChoice,
  FormSection,
} from "@/types/form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchSystemEncryptionKey, encryptJSON } from "@/lib/encryption/crypto";

interface FormRendererProps {
  formId: string;
  formData: FormData;
  userEmail: string;
}

type FormResponses = Record<string, string | string[]>;

export function FormRenderer({ formId, formData, userEmail }: FormRendererProps) {
  const router = useRouter();
  const [responses, setResponses] = useState<FormResponses>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleInputChange = (fieldId: string, value: string) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }));
    // Clear error when user starts typing
    if (errors[fieldId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  const handleCheckboxChange = (
    fieldId: string,
    choiceValue: string,
    checked: boolean
  ) => {
    setResponses((prev) => {
      const currentValues = (prev[fieldId] as string[]) || [];
      if (checked) {
        return { ...prev, [fieldId]: [...currentValues, choiceValue] };
      } else {
        return {
          ...prev,
          [fieldId]: currentValues.filter((v) => v !== choiceValue),
        };
      }
    });
    // Clear error when user changes checkbox
    if (errors[fieldId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    formData.sections.forEach((section) => {
      section.fields.forEach((field) => {
        if (field.required) {
          const value = responses[field.id];
          if (!value || (Array.isArray(value) && value.length === 0)) {
            newErrors[field.id] = "This field is required";
          } else if (typeof value === "string" && value.trim() === "") {
            newErrors[field.id] = "This field is required";
          }
        }
      });
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Fetch encryption key
      const encryptionKey = await fetchSystemEncryptionKey();

      // 2. Encrypt responses
      const { encryptedData, iv } = await encryptJSON(responses, encryptionKey);

      // 3. Submit encrypted data
      const response = await fetch("/api/forms/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formId,
          studentEmail: userEmail,
          responses: { encrypted: encryptedData, iv },
          isEncrypted: true,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit form");
      }

      // Redirect to dashboard on success
      router.push("/dashboard?submitted=true");
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "An error occurred"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderShortAnswer = (field: FormField) => {
    // Support legacy data with titleJa/subtitleJa
    const fieldTitle = (field as any).title || (field as any).titleJa || "";
    const fieldSubtitle = (field as any).subtitle || (field as any).subtitleJa || "";

    return (
      <div key={field.id} className="space-y-2">
        <Label htmlFor={field.id} className="text-base font-medium">
          {fieldTitle}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        {fieldSubtitle && (
          <p className="text-sm text-muted-foreground">
            {fieldSubtitle}
          </p>
        )}
        <Input
          id={field.id}
          placeholder={field.label}
          value={(responses[field.id] as string) || ""}
          onChange={(e) => handleInputChange(field.id, e.target.value)}
          className={errors[field.id] ? "border-destructive" : ""}
        />
        {errors[field.id] && (
          <p className="text-sm text-destructive">{errors[field.id]}</p>
        )}
      </div>
    );
  };

  const renderLongAnswer = (field: FormField) => {
    // Support legacy data with titleJa/subtitleJa
    const fieldTitle = (field as any).title || (field as any).titleJa || "";
    const fieldSubtitle = (field as any).subtitle || (field as any).subtitleJa || "";

    return (
      <div key={field.id} className="space-y-2">
        <Label htmlFor={field.id} className="text-base font-medium">
          {fieldTitle}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        {fieldSubtitle && (
          <p className="text-sm text-muted-foreground">
            {fieldSubtitle}
          </p>
        )}
        <Textarea
          id={field.id}
          placeholder={field.label}
          value={(responses[field.id] as string) || ""}
          onChange={(e) => handleInputChange(field.id, e.target.value)}
          className={`min-h-[100px] ${errors[field.id] ? "border-destructive" : ""}`}
          rows={4}
        />
        {errors[field.id] && (
          <p className="text-sm text-destructive">{errors[field.id]}</p>
        )}
      </div>
    );
  };

  const renderCheckboxes = (field: FormField) => {
    const currentValues = (responses[field.id] as string[]) || [];
    // Support legacy data with titleJa/subtitleJa
    const fieldTitle = (field as any).title || (field as any).titleJa || "";
    const fieldSubtitle = (field as any).subtitle || (field as any).subtitleJa || "";

    return (
      <div key={field.id} className="space-y-3">
        <Label className="text-base font-medium">
          {fieldTitle}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        {fieldSubtitle && (
          <p className="text-sm text-muted-foreground">
            {fieldSubtitle}
          </p>
        )}
        <div className="space-y-2">
          {field.choices?.map((choice: FormFieldChoice) => {
            // Support legacy data with labelJa
            const choiceLabel = (choice as any).label || (choice as any).labelJa || "";
            // Use value if set, otherwise fall back to label for human-readable storage
            const choiceValue = choice.value || choiceLabel || choice.id;
            return (
              <div key={choice.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`${field.id}-${choice.id}`}
                  checked={currentValues.includes(choiceValue)}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange(field.id, choiceValue, checked as boolean)
                  }
                />
                <Label
                  htmlFor={`${field.id}-${choice.id}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {choiceLabel}
                </Label>
              </div>
            );
          })}
        </div>
        {errors[field.id] && (
          <p className="text-sm text-destructive">{errors[field.id]}</p>
        )}
      </div>
    );
  };

  const renderDropdown = (field: FormField) => {
    // Support legacy data with titleJa/subtitleJa
    const fieldTitle = (field as any).title || (field as any).titleJa || "";
    const fieldSubtitle = (field as any).subtitle || (field as any).subtitleJa || "";

    return (
      <div key={field.id} className="space-y-2">
        <Label htmlFor={field.id} className="text-base font-medium">
          {fieldTitle}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        {fieldSubtitle && (
          <p className="text-sm text-muted-foreground">
            {fieldSubtitle}
          </p>
        )}
        <Select
          value={(responses[field.id] as string) || ""}
          onValueChange={(value) => handleInputChange(field.id, value)}
        >
          <SelectTrigger
            className={errors[field.id] ? "border-destructive" : ""}
          >
            <SelectValue placeholder={field.label || "オプションを選択"} />
          </SelectTrigger>
          <SelectContent>
            {field.choices?.map((choice: FormFieldChoice) => {
              // Support legacy data with labelJa
              const choiceLabel = (choice as any).label || (choice as any).labelJa || "";
              // Use value if set, otherwise fall back to label for human-readable storage
              const choiceValue = choice.value || choiceLabel || choice.id;
              return (
                <SelectItem key={choice.id} value={choiceValue}>
                  {choiceLabel}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        {errors[field.id] && (
          <p className="text-sm text-destructive">{errors[field.id]}</p>
        )}
      </div>
    );
  };

  const renderField = (field: FormField) => {
    switch (field.type) {
      case "shortanswer":
        return renderShortAnswer(field);
      case "longanswer":
        return renderLongAnswer(field);
      case "checkboxes":
        return renderCheckboxes(field);
      case "dropdown":
        return renderDropdown(field);
      default:
        return null;
    }
  };

  const renderSection = (section: FormSection) => {
    // Support legacy data with titleJa/descriptionJa
    const sectionTitle = (section as any).title || (section as any).titleJa || "";
    const sectionDescription = (section as any).description || (section as any).descriptionJa || "";

    return (
      <Card key={section.id} className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">
            {sectionTitle}
          </CardTitle>
          {sectionDescription && (
            <CardDescription>
              {sectionDescription}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {section.fields.map(renderField)}
        </CardContent>
      </Card>
    );
  };

  // Support legacy data with titleJa/descriptionJa
  const formTitle = (formData as any).title || (formData as any).titleJa || "";
  const formDescription = (formData as any).description || (formData as any).descriptionJa || "";

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-2xl font-bold">
          {formTitle}
        </h1>
        {formDescription && (
          <p className="text-muted-foreground">
            {formDescription}
          </p>
        )}
      </div>

      <div className="space-y-4">{formData.sections.map(renderSection)}</div>

      {submitError && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
          <p className="text-sm text-destructive">{submitError}</p>
        </div>
      )}

      <div className="flex justify-end gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard")}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Form"}
        </Button>
      </div>
    </form>
  );
}
