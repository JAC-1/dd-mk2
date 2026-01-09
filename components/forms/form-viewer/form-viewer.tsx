"use client";

import { FormData, FormField, FormSection } from "@/types/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface FormViewerProps {
  formData: FormData;
}

export function FormViewer({ formData }: FormViewerProps) {
  const renderField = (field: FormField) => {
    const fieldTypeLabels = {
      shortanswer: "短い回答",
      longanswer: "長い回答",
      checkboxes: "チェックボックス",
      dropdown: "ドロップダウン",
    };

    // Support legacy data with titleJa/subtitleJa
    const fieldTitle = (field as any).title || (field as any).titleJa || "";
    const fieldSubtitle = (field as any).subtitle || (field as any).subtitleJa || "";

    return (
      <div key={field.id} className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-medium">{fieldTitle}</h4>
            {fieldSubtitle && (
              <p className="text-sm text-muted-foreground">{fieldSubtitle}</p>
            )}
          </div>
          <Badge variant="outline" className="ml-2">
            {fieldTypeLabels[field.type]}
          </Badge>
        </div>
        {field.choices && field.choices.length > 0 && (
          <div className="ml-4 space-y-1">
            {field.choices.map((choice) => (
              <div key={choice.id} className="text-sm text-muted-foreground">
                • {(choice as any).label || (choice as any).labelJa || ""}
              </div>
            ))}
          </div>
        )}
        {field.required && (
          <p className="text-xs text-red-600">必須</p>
        )}
      </div>
    );
  };

  const renderSection = (section: FormSection) => {
    // Support legacy data with titleJa/descriptionJa
    const sectionTitle = (section as any).title || (section as any).titleJa || "";
    const sectionDescription = (section as any).description || (section as any).descriptionJa || "";

    return (
      <Card key={section.id} className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">{sectionTitle}</CardTitle>
          {sectionDescription && (
            <CardDescription>{sectionDescription}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {section.fields.map(renderField)}
        </CardContent>
      </Card>
    );
  };

  // Support legacy data with titleJa/descriptionJa
  const formTitle = (formData as any).title || (formData as any).titleJa || "";
  const formDescription = (formData as any).description || (formData as any).descriptionJa || "";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">{formTitle}</h1>
        {formDescription && (
          <p className="text-muted-foreground">{formDescription}</p>
        )}
      </div>
      <div className="space-y-4">
        {formData.sections.map(renderSection)}
      </div>
    </div>
  );
}

