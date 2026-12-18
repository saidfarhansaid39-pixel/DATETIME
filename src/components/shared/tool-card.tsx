import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import type { ToolCardData } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: ToolCardData;
  isFavorite?: boolean;
  onToggleFavorite?: (href: string) => void;
}

export function ToolCard({ tool, isFavorite = false, onToggleFavorite }: ToolCardProps) {
  if (!onToggleFavorite) {
    return (
      <Link href={tool.href}>
        <Card className="group h-full hover:border-primary/20 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 text-xl">
                {tool.icon}
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-base group-hover:text-primary transition-colors">
                  {tool.title}
                </CardTitle>
                <CardDescription className="mt-1 line-clamp-2">
                  {tool.description}
                </CardDescription>
              </div>
            </div>
            <div className="mt-4">
              <Badge variant="secondary" className="text-xs">
                {tool.category}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <div className="group relative h-full">
      <Link
        href={tool.href}
        aria-label={tool.title}
        className="absolute inset-0 z-10 rounded-2xl"
      />
      <button
        type="button"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        onClick={(e) => {
          e.preventDefault();
          onToggleFavorite(tool.href);
        }}
        className={cn(
          "absolute end-1 top-1 z-20 flex h-11 w-11 items-center justify-center rounded-full transition-colors sm:end-3 sm:top-3",
          isFavorite
            ? "text-amber-500 hover:text-amber-600"
            : "text-muted-foreground/40 hover:text-amber-500"
        )}
      >
        <Star className={cn("h-4 w-4", isFavorite && "fill-amber-400 text-amber-500")} />
      </button>
      <Card className="pointer-events-none h-full group-hover:border-primary/20 group-hover:shadow-lg transition-all duration-300">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 text-xl">
              {tool.icon}
            </div>
            <div className="flex-1 min-w-0 pe-8">
              <CardTitle className="text-base group-hover:text-primary transition-colors">
                {tool.title}
              </CardTitle>
              <CardDescription className="mt-1 line-clamp-2">
                {tool.description}
              </CardDescription>
            </div>
          </div>
          <div className="mt-4">
            <Badge variant="secondary" className="text-xs">
              {tool.category}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
