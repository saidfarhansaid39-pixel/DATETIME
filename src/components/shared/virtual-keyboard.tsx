"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { Delete, Space, ArrowUp, Eraser } from "lucide-react";
import { cn } from "@/lib/utils";

interface VirtualKeyboardProps {
  keyMap: Record<string, string[]>;
  onKeyPress: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSpace: () => void;
  onShift: () => void;
  isShiftPressed: boolean;
}

export function VirtualKeyboard({
  keyMap,
  onKeyPress,
  onBackspace,
  onClear,
  onSpace,
  onShift,
  isShiftPressed,
}: VirtualKeyboardProps) {
  const te = useTranslations("toolExtras");
  // Get all unique row numbers present in the keyMap
  const rowNumbers = Array.from(new Set(
    Object.keys(keyMap)
      .filter((k) => k.startsWith("row"))
      .map((k) => parseInt(k.replace("row", ""), 10))
  )).sort((a, b) => a - b);

  return (
    <div className="w-full space-y-2 p-4 bg-muted/30 rounded-xl border border-border/50 shadow-inner">
      {/* Main Keys */}
      <div className="flex flex-col gap-2">
        {rowNumbers.map((num) => {
          const normalRowKey = `row${num}`;
          const shiftRowKey = `shiftRow${num}`;
          
          // If shift is pressed, use shiftRow if available, otherwise fallback to normal row
          const currentKeys = isShiftPressed 
            ? (keyMap[shiftRowKey] || keyMap[normalRowKey] || [])
            : (keyMap[normalRowKey] || []);

          if (currentKeys.length === 0) return null;

          return (
            <div key={num} className="flex justify-center gap-1.5">
              {currentKeys.map((key, idx) => (
                <Button
                  key={`${num}-${idx}`}
                  variant="secondary"
                  className="h-12 min-w-[40px] sm:h-14 sm:min-w-[50px] text-base font-medium transition-all active:scale-95"
                  onClick={() => onKeyPress(key)}
                >
                  {key}
                </Button>
              ))}
            </div>
          );
        })}
      </div>

      {/* Control Keys */}
      <div className="flex justify-center gap-2 pt-2">
        <Button
          variant={isShiftPressed ? "default" : "outline"}
          size="sm"
          className="h-10 px-4"
          onClick={onShift}
        >
          <ArrowUp className={cn("h-4 w-4", isShiftPressed && "fill-current")} />
          <span className="ml-2">{te("shift")}</span>
        </Button>

        <Button variant="outline" size="sm" className="h-10 px-4" onClick={onBackspace}>
          <Delete className="h-4 w-4 mr-2" />
          Back
        </Button>

        <Button variant="outline" size="sm" className="h-10 px-4" onClick={onClear}>
          <Eraser className="h-4 w-4 mr-2" />
          Clear
        </Button>

        <Button variant="secondary" size="sm" className="h-10 px-8" onClick={onSpace}>
          <Space className="h-4 w-4 mr-2" />
          Space
        </Button>
      </div>
    </div>
  );
}
