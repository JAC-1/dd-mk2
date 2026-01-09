import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FormMetadataEditorProps {
  formType: string;
  formTitle: string;
  formDescription: string;
  onFormTypeChange: (value: string) => void;
  onFormTitleChange: (value: string) => void;
  onFormDescriptionChange: (value: string) => void;
}

export function FormMetadataEditor({
  formType,
  formTitle,
  formDescription,
  onFormTypeChange,
  onFormTitleChange,
  onFormDescriptionChange,
}: FormMetadataEditorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Form Details</CardTitle>
        <CardDescription>Configure your form's basic information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="formType">フォームタイプ *</Label>
          <Input
            id="formType"
            placeholder="例：学生申請、フィードバック調査"
            value={formType}
            onChange={(e) => onFormTypeChange(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="formTitle">フォームタイトル *</Label>
          <Input
            id="formTitle"
            placeholder="フォームタイトルを入力"
            value={formTitle}
            onChange={(e) => onFormTitleChange(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="formDescription">説明</Label>
          <textarea
            id="formDescription"
            placeholder="フォームの説明を入力"
            value={formDescription}
            onChange={(e) => onFormDescriptionChange(e.target.value)}
            rows={3}
            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
          />
        </div>
      </CardContent>
    </Card>
  );
}
