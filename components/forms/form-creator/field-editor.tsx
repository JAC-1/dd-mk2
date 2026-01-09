import { FormField, FormFieldType } from "@/types/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor={`field-title-${field.id}`} className="text-xs">
            タイトル
          </Label>
          <Input
            id={`field-title-${field.id}`}
            placeholder="フィールドタイトル"
            value={field.title}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { title: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`field-subtitle-${field.id}`} className="text-xs">
            サブタイトル
          </Label>
          <Input
            id={`field-subtitle-${field.id}`}
            placeholder="フィールドのサブタイトル"
            value={field.subtitle}
            onChange={(e) =>
              onUpdate(sectionIndex, fieldIndex, { subtitle: e.target.value })
            }
            className="text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor={`field-label-${field.id}`} className="text-xs">
              ラベル
            </Label>
            <Input
              id={`field-label-${field.id}`}
              placeholder="フィールドラベル"
              value={field.label}
              onChange={(e) =>
                onUpdate(sectionIndex, fieldIndex, { label: e.target.value })
              }
              className="text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`field-type-${field.id}`} className="text-xs">
              タイプ
            </Label>
            <Select
              value={field.type}
              onValueChange={(value) =>
                onUpdate(sectionIndex, fieldIndex, {
                  type: value as FormFieldType,
                })
              }
            >
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="shortanswer">短い回答</SelectItem>
                <SelectItem value="longanswer">長い回答</SelectItem>
                <SelectItem value="checkboxes">チェックボックス</SelectItem>
                <SelectItem value="dropdown">ドロップダウン</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
          <span className="text-sm font-medium">必須</span>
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
