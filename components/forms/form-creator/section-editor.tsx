import { FormField, FormSection } from "@/types/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Plus } from "lucide-react";
import { FormFieldEditor } from "./field-editor";

interface FormSectionEditorProps {
  section: FormSection;
  sectionIndex: number;
  onUpdateSection: (sectionIndex: number, updates: Partial<FormSection>) => void;
  onUpdateField: (sectionIndex: number, fieldIndex: number, updates: Partial<FormField>) => void;
  onAddField: (sectionIndex: number) => void;
  onRemoveField: (sectionIndex: number, fieldIndex: number) => void;
  onRemoveSection: (sectionIndex: number) => void;
}

export function FormSectionEditor({
  section,
  sectionIndex,
  onUpdateSection,
  onUpdateField,
  onAddField,
  onRemoveField,
  onRemoveSection,
}: FormSectionEditorProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Section {sectionIndex + 1}</CardTitle>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onRemoveSection(sectionIndex)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor={`section-title-${section.id}`}>Section Title</Label>
            <Input
              id={`section-title-${section.id}`}
              placeholder="Enter section title (English)"
              value={section.title}
              onChange={(e) => onUpdateSection(sectionIndex, { title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`section-title-ja-${section.id}`}>セクションタイトル</Label>
            <Input
              id={`section-title-ja-${section.id}`}
              placeholder="セクションタイトルを入力"
              value={section.titleJa || ""}
              onChange={(e) => onUpdateSection(sectionIndex, { titleJa: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor={`section-description-${section.id}`}>
              Section Description
            </Label>
            <textarea
              id={`section-description-${section.id}`}
              placeholder="Enter section description (English)"
              value={section.description}
              onChange={(e) =>
                onUpdateSection(sectionIndex, { description: e.target.value })
              }
              rows={3}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`section-description-ja-${section.id}`}>
              説明
            </Label>
            <textarea
              id={`section-description-ja-${section.id}`}
              placeholder="セクションの説明を入力"
              value={section.descriptionJa || ""}
              onChange={(e) =>
                onUpdateSection(sectionIndex, { descriptionJa: e.target.value })
              }
              rows={3}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            />
          </div>
        </div>

        {/* Fields in Section */}
        <div className="space-y-3 mt-6 pt-4 border-t">
          {section.fields.map((field, fieldIndex) => (
            <FormFieldEditor
              key={field.id}
              field={field}
              sectionIndex={sectionIndex}
              fieldIndex={fieldIndex}
              onUpdate={onUpdateField}
              onRemove={onRemoveField}
            />
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onAddField(sectionIndex)}
          className="mt-2 w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Field
        </Button>
      </CardContent>
    </Card>
  );
}
