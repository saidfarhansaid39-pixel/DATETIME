"use client";

import { Component, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";

interface Props { children: ReactNode; fallback?: ReactNode; type?: string; }
interface State { hasError: boolean; error?: Error; }

const fallbackConfig: Record<string, { message: string; href: string; linkText: string }> = {
  city: { message: "Could not load city details. Please try again.", href: "/cities", linkText: "Browse cities" },
  time: { message: "Could not load time information.", href: "/time", linkText: "Go to Time & Date" },
  weather: { message: "Could not load weather forecast.", href: "/weather", linkText: "Go to Weather" },
  calculator: { message: "Could not load calculator.", href: "/calculators", linkText: "Browse calculators" },
  converter: { message: "Could not load converter.", href: "/converters", linkText: "Browse converters" },
  astronomy: { message: "Could not load astronomy data.", href: "/astronomy", linkText: "Go to Astronomy" },
  holiday: { message: "Could not load holiday data.", href: "/holidays", linkText: "Browse holidays" },
  calendar: { message: "Could not load calendar.", href: "/calendar", linkText: "Go to Calendar" },
};

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      const cfg = this.props.type ? fallbackConfig[this.props.type] : undefined;
      return (
        <div className="p-8 text-center">
          <p className="text-lg font-semibold text-destructive">{cfg?.message || "Something went wrong. Please try again."}</p>
          <p className="text-sm text-muted-foreground mt-1">{this.state.error?.message}</p>
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              onClick={() => this.setState({ hasError: false })}
              className="text-sm text-primary hover:underline"
            >
              Try again
            </button>
            <Link href={cfg?.href || "/"} className="text-sm text-primary hover:underline">
              {cfg?.linkText || "Go home"}
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
