import { ToolCard } from "./tool-card";
import type { ToolCardData } from "@/lib/types";

interface RelatedToolsProps {
  tools: ToolCardData[];
  title?: string;
}

export function RelatedTools({ tools, title }: RelatedToolsProps) {
  if (tools.length === 0) return null;
  return (
    <section className="w-full">
      {title && (
        <h2 className="text-2xl font-bold mb-6">{title}</h2>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
