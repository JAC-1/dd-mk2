"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { FormFieldChoice } from "@/types/form";

interface FieldChoicesProps {
  choices: FormFieldChoice[];
  fieldId: string;
  onChoicesChange: (choices: FormFieldChoice[]) => void;
}

export function FieldChoices({ choices, onChoicesChange }: FieldChoicesProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const addChoice = () => {
    const newChoice: FormFieldChoice = {
      id: crypto.randomUUID(),
      label: "",
      value: "",
    };
    onChoicesChange([...choices, newChoice]);
  };

  const removeChoice = (id: string) => {
    onChoicesChange(choices.filter((choice) => choice.id !== id));
  };

  const updateChoice = (id: string, field: string, value: string) => {
    const updated = choices.map((choice) =>
      choice.id === id ? { ...choice, [field]: value } : choice,
    );
    onChoicesChange(updated);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-3 p-3 bg-muted/50 rounded-lg border border-border">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Choices</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addChoice}
          className="text-xs"
        >
          <Plus className="w-3 h-3 mr-1" />
          Add Choice
        </Button>
      </div>

      <div className="space-y-2">
        {choices.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">
            No choices yet. Click "Add Choice" to get started.
          </p>
        ) : (
          choices.map((choice) => (
            <div
              key={choice.id}
              className="bg-background border border-border rounded-lg overflow-hidden"
            >
              {/* Choice Header */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center p-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpand(choice.id)}
                  className="flex-shrink-0 h-8 w-8 p-0"
                >
                  {expandedId === choice.id ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>

                <Input
                  placeholder="Label (what user sees)"
                  value={choice.label}
                  onChange={(e) =>
                    updateChoice(choice.id, "label", e.target.value)
                  }
                  className="text-sm flex-1"
                />

                <Input
                  placeholder="日本語 (Japanese)"
                  value={choice.labelJa || ""}
                  onChange={(e) =>
                    updateChoice(choice.id, "labelJa", e.target.value)
                  }
                  className="text-sm flex-1"
                />

                <Input
                  placeholder="Value (internal)"
                  value={choice.value}
                  onChange={(e) =>
                    updateChoice(choice.id, "value", e.target.value)
                  }
                  className="text-sm flex-1"
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeChoice(choice.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>

              {/* Expanded Details */}
              {expandedId === choice.id && (
                <div className="border-t border-border p-3 bg-muted/30 space-y-3">
                  <div className="text-xs font-semibold text-gray-600 mb-2">
                    Additional Fields
                  </div>

                  {/* Custom fields that user can add */}
                  <div className="space-y-2">
                    {Object.entries(choice)
                      .filter(
                        ([key]) =>
                          key !== "id" && key !== "label" && key !== "value",
                      )
                      .map(([key, val]) => (
                        <div key={key} className="flex gap-2">
                          <Input
                            placeholder="Field name"
                            value={key}
                            disabled
                            className="text-xs flex-1"
                          />
                          <Input
                            placeholder="Field value"
                            value={String(val)}
                            onChange={(e) =>
                              updateChoice(choice.id, key, e.target.value)
                            }
                            className="text-xs flex-1"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const updated = choices.map((opt) => {
                                if (opt.id === choice.id) {
                                  const { [key]: _, ...rest } = opt;
                                  return rest as FormFieldChoice;
                                }
                                return opt;
                              });
                              onChoicesChange(updated);
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const fieldName = `field_${Date.now()}`;
                      updateChoice(choice.id, fieldName, "");
                    }}
                    className="w-full text-xs"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Custom Field
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
