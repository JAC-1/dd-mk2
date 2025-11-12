import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FormMetadataEditorProps {
  formType: string;
  formTitle: string;
  formTitleJa: string;
  formDescription: string;
  formDescriptionJa: string;
  onFormTypeChange: (value: string) => void;
  onFormTitleChange: (value: string) => void;
  onFormTitleJaChange: (value: string) => void;
  onFormDescriptionChange: (value: string) => void;
  onFormDescriptionJaChange: (value: string) => void;
}

export function FormMetadataEditor({
  formType,
  formTitle,
  formTitleJa,
  formDescription,
  formDescriptionJa,
  onFormTypeChange,
  onFormTitleChange,
  onFormTitleJaChange,
  onFormDescriptionChange,
  onFormDescriptionJaChange,
}: FormMetadataEditorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Form Details</CardTitle>
        <CardDescription>Configure your form's basic information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="formType">Form Type *</Label>
          <Input
            id="formType"
            placeholder="e.g., Student Application, Feedback Survey"
            value={formType}
            onChange={(e) => onFormTypeChange(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="formTitle">Form Title *</Label>
            <Input
              id="formTitle"
              placeholder="Enter form title (English)"
              value={formTitle}
              onChange={(e) => onFormTitleChange(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="formTitleJa">Form Title (日本語)</Label>
            <Input
              id="formTitleJa"
              placeholder="フォームタイトルを入力"
              value={formTitleJa}
              onChange={(e) => onFormTitleJaChange(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="formDescription">Form Description</Label>
            <textarea
              id="formDescription"
              placeholder="Enter form description (English)"
              value={formDescription}
              onChange={(e) => onFormDescriptionChange(e.target.value)}
              rows={3}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="formDescriptionJa">説明 (Japanese)</Label>
            <textarea
              id="formDescriptionJa"
              placeholder="フォームの説明を入力"
              value={formDescriptionJa}
              onChange={(e) => onFormDescriptionJaChange(e.target.value)}
              rows={3}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
