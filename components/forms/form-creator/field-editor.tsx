import { FormField, FormFieldType } from "@/types/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import { FieldChoices } from "./field-options";

interface FormFieldEditorProps {
  field: FormField;
  sectionIndex: number;
  fieldIndex: number;
  onUpdate: (sectionIndex: number, fieldIndex: number, updates: Partial<FormField>) => void;
  onRemove: (sectionIndex: number, fieldIndex: number) => void;
}

export function FormFieldEditor({
  field,
  sectionIndex,
  fieldIndex,
  onUpdate,
  onRemove,
}: FormFieldEditorProps) {
  return (
    <div className="p-4 bg-muted/30 rounded-lg space-y-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium">Field {fieldIndex + 1}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(sectionIndex, fieldIndex)}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor={`field-title-${field.id}`} className="text-xs">
            Title (English)
          </Label>
          <Input
            id={`field-title-${field.id}`}
            placeholder="Field title"
            value={field.title}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { title: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`field-title-ja-${field.id}`} className="text-xs">
            タイトル (Japanese)
          </Label>
          <Input
            id={`field-title-ja-${field.id}`}
            placeholder="フィールドタイトル"
            value={field.titleJa || ""}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { titleJa: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`field-subtitle-${field.id}`} className="text-xs">
            Subtitle (English)
          </Label>
          <Input
            id={`field-subtitle-${field.id}`}
            placeholder="Field subtitle"
            value={field.subtitle}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { subtitle: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`field-subtitle-ja-${field.id}`} className="text-xs">
            サブタイトル (Japanese)
          </Label>
          <Input
            id={`field-subtitle-ja-${field.id}`}
            placeholder="フィールドのサブタイトル"
            value={field.subtitleJa || ""}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { subtitleJa: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`field-label-${field.id}`} className="text-xs">
            Label
          </Label>
          <Input
            id={`field-label-${field.id}`}
            placeholder="Field label"
            value={field.label}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { label: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`field-type-${field.id}`} className="text-xs">
            Type
          </Label>
          <select
            id={`field-type-${field.id}`}
            value={field.type}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, {
                type: e.target.value as FormFieldType,
              })
            }
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="shortanswer">Short Answer</option>
            <option value="longanswer">Long Answer</option>
            <option value="checkboxes">Checkboxes</option>
            <option value="dropdown">Dropdown</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={field.required || false}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { required: e.target.checked })
            }
            className="rounded border-input"
          />
          <span className="text-sm font-medium">Required</span>
        </label>
      </div>

      {(field.type === "dropdown" || field.type === "checkboxes" || field.type === "longanswer") && (
        <FieldChoices
          choices={field.choices || []}
          fieldId={field.id}
          onChoicesChange={(choices) =>
            onUpdate(sectionIndex, fieldIndex, { choices })
          }
        />
      )}
    </div>
  );
}
