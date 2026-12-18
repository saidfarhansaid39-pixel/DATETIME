"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, CircleMarker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

export type MapViewProps = {
  lat: number;
  lng: number;
  name: string;
  countryName?: string;
  zoom?: number;
};

function createPinIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:26px;height:36px;">
      <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(2.2);width:14px;height:14px;border-radius:9999px;background:hsl(var(--primary) / 0.25);filter:blur(3px);"></div>
      <svg width="26" height="36" viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 8.4 10.28 18.6 10.72 19.03a1.8 1.8 0 0 0 2.56 0C13.72 30.6 24 20.4 24 12c0-6.63-5.37-12-12-12z" fill="#ef4444" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="12" cy="12" r="4.2" fill="#ffffff"/>
      </svg>
    </div>`,
    iconSize: [26, 36],
    iconAnchor: [13, 34],
    popupAnchor: [0, -30],
  });
}

export default function MapView({ lat, lng, name, countryName, zoom = 11 }: MapViewProps) {
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setDark(root.classList.contains("dark"));
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const icon = useMemo(() => createPinIcon(), []);

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={zoom}
      scrollWheelZoom={false}
      className="h-full w-full z-0"
    >
      <TileLayer
        key={dark ? "dark" : "light"}
        attribution={ATTRIBUTION}
        url={
          dark
            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        }
      />
      <CircleMarker
        center={[lat, lng]}
        radius={22}
        pathOptions={{ color: "#ef4444", weight: 1, opacity: 0.35, fillColor: "#ef4444", fillOpacity: 0.12 }}
      />
      <Marker position={[lat, lng]} icon={icon}>
        <Popup>
          <strong>{name}</strong>
          {countryName ? <>, {countryName}</> : null}
          <br />
          <span style={{ fontSize: 12 }}>
            {Math.abs(lat).toFixed(4)}°{lat >= 0 ? "N" : "S"}, {Math.abs(lng).toFixed(4)}°{lng >= 0 ? "E" : "W"}
          </span>
        </Popup>
      </Marker>
    </MapContainer>
  );
}
