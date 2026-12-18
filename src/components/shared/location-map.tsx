"use client";

import dynamic from "next/dynamic";
import { ExternalLink } from "lucide-react";
import type { MapViewProps } from "./map-view";

const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" />,
});

export type LocationMapProps = MapViewProps & {
  className?: string;
};

export function LocationMap({ lat, lng, name, countryName, zoom, className = "h-72 sm:h-80" }: LocationMapProps) {
  const osmHref = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;
  return (
    <div className={`relative overflow-hidden rounded-xl border ${className}`}>
      <MapView lat={lat} lng={lng} name={name} countryName={countryName} zoom={zoom} />
      <a
        href={osmHref}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-2 right-2 z-[1000] inline-flex items-center gap-1 rounded-md bg-background/90 px-2 py-1 text-xs text-muted-foreground shadow-sm border hover:text-primary transition-colors"
      >
        View larger map <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
