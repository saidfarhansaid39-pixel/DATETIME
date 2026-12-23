"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Props {
  citySlug: string;
  cityName: string;
}

export function EmbedWidget({ citySlug, cityName }: Props) {
  const te = useTranslations("toolExtras");
  const widgetUrl = `https://datetimefrom.com/api/widgets/clock/${citySlug}`;
  const iframeCode = `<iframe src="${widgetUrl}" width="300" height="250" frameborder="0" title="Current time in ${cityName}"></iframe>`;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold mb-2">{te("embedThisClock")}</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {te("embedClockDesc", { city: cityName })}
        </p>
        <div className="bg-muted rounded-lg p-3 mb-4">
          <pre className="text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap break-all font-mono">
            {iframeCode}
          </pre>
        </div>
        <Button onClick={handleCopy} variant="outline" size="sm" className="w-full sm:w-auto">
          {copied ? te("copied") : te("copyEmbedCode")}
        </Button>
      </CardContent>
    </Card>
  );
}
