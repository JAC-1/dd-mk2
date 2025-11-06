import { FormData } from "@/types/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface JsonPreviewProps {
  formData: FormData;
}

export function JsonPreview({ formData }: JsonPreviewProps) {
  return (
    <div className="flex-1 sticky top-6 h-fit">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Form JSON Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted p-4 rounded-lg overflow-auto max-h-[calc(100vh-150px)]">
            <pre className="text-xs font-mono whitespace-pre-wrap break-words text-muted-foreground">
              {JSON.stringify(formData, null, 2)}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
