import Script from "next/script";

/**
 * Loads Google Maps JS API when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured.
 * Key is read from env (never hardcoded). No callback is attached unless a global
 * initMap function already exists.
 */
export function GoogleMapsScript() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) return null;
  const callback =
    typeof window !== "undefined" &&
    typeof (window as Window & { initMap?: () => void }).initMap === "function"
      ? "&callback=initMap"
      : "";
  const src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places${callback}`;
  return <Script src={src} strategy="afterInteractive" />;
}
