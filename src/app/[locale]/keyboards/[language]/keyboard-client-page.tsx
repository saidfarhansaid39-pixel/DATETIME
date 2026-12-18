"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { VirtualKeyboard } from "@/components/shared/virtual-keyboard";

interface KeyboardClientPageProps {
  langName: string;
  langCode: string;
  langDirection: "ltr" | "rtl";
  keyMap: Record<string, string[]>;
}

export function KeyboardClientPage({
  langName,
  langCode,
  langDirection,
  keyMap,
}: KeyboardClientPageProps) {
  const [mounted, setMounted] = useState(false);
  const [text, setText] = useState("");
  const [isShiftPressed, setIsShiftPressed] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleKeyPress = (key: string) => {
    setText((prev) => prev + key);
  };

  const handleBackspace = () => {
    setText((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setText("");
  };

  const handleSpace = () => {
    setText((prev) => prev + " ");
  };

  const handleShift = () => {
    setIsShiftPressed(!isShiftPressed);
  };

  if (!mounted) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="mb-6">
          <CardContent className="p-4 sm:p-6">
            <div className="h-[120px] w-full bg-muted rounded mb-4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Type in ${langName}...`}
            className="min-h-[120px] text-lg mb-4"
            dir={langDirection}
          />
          <VirtualKeyboard
            keyMap={keyMap}
            onKeyPress={handleKeyPress}
            onBackspace={handleBackspace}
            onClear={handleClear}
            onSpace={handleSpace}
            onShift={handleShift}
            isShiftPressed={isShiftPressed}
          />
        </CardContent>
      </Card>
    </div>
  );
}
