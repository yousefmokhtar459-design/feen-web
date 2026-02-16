import "maplibre-gl/dist/maplibre-gl.css";
import maplibregl, { Map as MLMap, Marker } from "maplibre-gl";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../lib/i18n";
import { t } from "../lib/i18n";
import { formatUpdated } from "../lib/time";

type LiveLocationRow = {
  user_id: string;
  lat: number;
  lng: number;
  accuracy_m: number | null;
  updated_at: string;
  email: string | null;
};

type Props = {
  lang: Lang;
  theme: "dark" | "light";
  my: { lat: number; lng: number; accuracy?: number | null; updatedAt?: string | null } | null;
  others: LiveLocationRow[];
  focusedUserId?: string | null;
};

export function MapView({ lang, theme, my, others, focusedUserId }: Props) {
  const mapRef = useRef<MLMap | null>(null);
  const elRef = useRef<HTMLDivElement | null>(null);
  const myMarkerRef = useRef<Marker | null>(null);
  const otherMarkersRef = useRef<Map<string, Marker>>(new Map());
  const [ready, setReady] = useState(false);

  const style = useMemo(() => {
    // Light/dark basemap tiles from OpenStreetMap (standard) with simple styling via raster.
    // (MapLibre can also use vector styles; this is the most "no keys needed" stable setup.)
    const tiles =
      theme === "dark"
        ? "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
        : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

    return {
      version: 8,
      sources: {
        raster: {
          type: "raster",
          tiles: [tiles],
          tileSize: 256,
          attribution:
            theme === "dark"
              ? "© OpenMapTiles © OpenStreetMap contributors © Stadia Maps"
              : "© OpenStreetMap contributors",
        },
      },
      layers: [{ id: "raster", type: "raster", source: "raster" }],
    } as any;
  }, [theme]);

  useEffect(() => {
    if (!elRef.current) return;
    if (mapRef.current) return;

    const map = new maplibregl.Map({
      container: elRef.current,
      style,
      center: [29.9187, 31.2001], // Cairo-ish default
      zoom: 11,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new maplibregl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showAccuracyCircle: true,
    }), "top-right");

    mapRef.current = map;
    map.on("load", () => setReady(true));

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update style on theme change (recreate style)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(style);
  }, [style]);

  // My marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (!my) return;

    if (!myMarkerRef.current) {
      const el = document.createElement("div");
      el.className = "h-4 w-4 rounded-full bg-indigo-400 ring-4 ring-indigo-400/25";
      myMarkerRef.current = new maplibregl.Marker({ element: el }).setLngLat([my.lng, my.lat]).addTo(map);
    } else {
      myMarkerRef.current.setLngLat([my.lng, my.lat]);
    }

    if (focusedUserId === "me") {
      map.easeTo({ center: [my.lng, my.lat], zoom: 15 });
    }
  }, [my, ready, focusedUserId]);

  // Other markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    const byId = new Map<string, LiveLocationRow>();
    for (const row of others) byId.set(row.user_id, row);

    // remove missing
    for (const [id, marker] of otherMarkersRef.current.entries()) {
      if (!byId.has(id)) {
        marker.remove();
        otherMarkersRef.current.delete(id);
      }
    }

    // add/update
    for (const [id, row] of byId.entries()) {
      const existing = otherMarkersRef.current.get(id);
      if (!existing) {
        const el = document.createElement("div");
        el.className = "h-4 w-4 rounded-full bg-emerald-400 ring-4 ring-emerald-400/25";
        const marker = new maplibregl.Marker({ element: el }).setLngLat([row.lng, row.lat]).addTo(map);
        otherMarkersRef.current.set(id, marker);
      } else {
        existing.setLngLat([row.lng, row.lat]);
      }
      if (focusedUserId && focusedUserId === id) {
        map.easeTo({ center: [row.lng, row.lat], zoom: 15 });
      }
    }
  }, [others, ready, focusedUserId]);

  const rtl = lang === "ar";

  return (
    <div className="w-full h-[calc(100vh-110px)] pt-[110px]">
      <div className="mx-auto max-w-5xl px-3 h-full">
        <div className="glass rounded-2xl overflow-hidden h-full relative">
          <div ref={elRef} className="absolute inset-0" />
          <div className={`absolute left-3 right-3 bottom-3 flex flex-col gap-2 ${rtl ? "items-end" : "items-start"}`}>
            <div className="glass rounded-2xl px-4 py-3 text-sm max-w-[560px]">
              <div className="font-semibold mb-1">{t(lang, "myLocation")}</div>
              {my ? (
                <div className="text-xs opacity-90">
                  <div>Lat: {my.lat.toFixed(6)} • Lng: {my.lng.toFixed(6)}</div>
                  <div>{t(lang, "accuracy")}: {my.accuracy ? `${Math.round(my.accuracy)}m` : "-" } • {t(lang, "updated")}: {my.updatedAt ? formatUpdated(my.updatedAt, lang) : "-"}</div>
                </div>
              ) : (
                <div className="text-xs opacity-80">—</div>
              )}
              <div className="mt-2 text-xs opacity-80">
                {t(lang, "toSeeOthers")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
