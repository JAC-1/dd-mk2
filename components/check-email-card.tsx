"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AnimatedText from "./ui/animated-text";

export default function CheckEmail({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            <AnimatedText text="マジックリンクを確認" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AnimatedText
            text="メールの受信トレイを確認し、マジックリンクをクリックしてサインインを完了してください。"
            delay={0.56}
          />
        </CardContent>
      </Card>
    </div>
  );
}
