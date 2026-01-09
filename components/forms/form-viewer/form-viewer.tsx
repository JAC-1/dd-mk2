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
      shortanswer: "Short Answer",
      longanswer: "Long Answer",
      checkboxes: "Checkboxes",
      dropdown: "Dropdown",
    };

    const fieldTitle = field.titleJa || field.title;
    const fieldSubtitle = field.subtitleJa || field.subtitle;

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
                • {choice.labelJa || choice.label}
              </div>
            ))}
          </div>
        )}
        {field.required && (
          <p className="text-xs text-red-600">Required</p>
        )}
      </div>
    );
  };

  const renderSection = (section: FormSection) => {
    const sectionTitle = section.titleJa || section.title;
    const sectionDescription = section.descriptionJa || section.description;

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

  const formTitle = formData.titleJa || formData.title;
  const formDescription = formData.descriptionJa || formData.description;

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

