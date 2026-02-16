import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type { Lang } from "../lib/i18n";
import { t } from "../lib/i18n";
import { Button } from "../components/Button";
import { MapView } from "../components/MapView";

type LiveLocationRow = {
  user_id: string;
  lat: number;
  lng: number;
  accuracy_m: number | null;
  updated_at: string;
  email: string | null;
};

function canGeo() {
  return typeof navigator !== "undefined" && "geolocation" in navigator;
}

export function MapPage({ lang, theme, session }: { lang: Lang; theme: "dark" | "light"; session: Session | null; }) {
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  const [my, setMy] = useState<{ lat: number; lng: number; accuracy?: number | null; updatedAt?: string | null } | null>(null);
  const [others, setOthers] = useState<LiveLocationRow[]>([]);
  const [focusedUserId, setFocusedUserId] = useState<string | null>(null);

  const email = session?.user?.email ?? null;

  const rtl = lang === "ar";

  // Load others I'm allowed to see (users who shared with my email)
  useEffect(() => {
    let active = true;
    async function load() {
      if (!session?.user?.id || !email) return;
      setError(null);

      const { data, error } = await supabase
        .from("v_shared_live_locations")
        .select("*")
        .order("updated_at", { ascending: false });

      if (!active) return;
      if (error) setError(error.message);
      else setOthers((data ?? []) as any);
    }
    load();

    // Realtime subscribe (Postgres changes)
    const channel = supabase
      .channel("feen_live_locations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "live_locations" },
        () => load()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [session?.user?.id, email]);

  // Watch position and upsert
  useEffect(() => {
    if (!tracking) return;
    if (!session?.user?.id) return;

    if (!canGeo()) {
      setError(t(lang, "geoNotSupported"));
      setTracking(false);
      return;
    }

    setError(null);

    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        setMy({ lat, lng, accuracy, updatedAt: new Date().toISOString() });

        // Upsert to Supabase
        const { error } = await supabase.from("live_locations").upsert({
          user_id: session.user.id,
          lat,
          lng,
          accuracy_m: accuracy,
          updated_at: new Date().toISOString(),
        });

        if (error) setError(error.message);
      },
      (err) => {
        setError(err.message || t(lang, "permissionNeeded"));
        setTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [tracking, session?.user?.id, lang]);

  const controls = useMemo(() => {
    if (!session) {
      return (
        <div className={`glass rounded-2xl px-4 py-3 text-sm ${rtl ? "text-right" : ""}`}>
          {t(lang, "needAuth")}
        </div>
      );
    }

    return (
      <div className={`glass rounded-2xl px-4 py-3 flex flex-col gap-3 ${rtl ? "text-right" : ""}`}>
        <div className={`flex items-center justify-between gap-3 ${rtl ? "flex-row-reverse" : ""}`}>
          <div>
            <div className="font-semibold">{t(lang, "map")}</div>
            <div className="text-xs opacity-80">{email}</div>
          </div>
          <Button
            onClick={() => setTracking((v) => !v)}
            variant={tracking ? "danger" : "primary"}
          >
            {tracking ? t(lang, "stopLive") : t(lang, "startLive")}
          </Button>
        </div>

        <div className="border-t border-white/10 pt-3">
          <div className="text-xs opacity-80 mb-2">{t(lang, "viewers")}: {others.length}</div>
          <div className="max-h-28 overflow-auto flex flex-col gap-2">
            {others.length === 0 ? (
              <div className="text-xs opacity-70">—</div>
            ) : (
              others.map((o) => (
                <button
                  key={o.user_id}
                  onClick={() => setFocusedUserId(o.user_id)}
                  className={`text-left rounded-xl border px-3 py-2 text-sm hover:bg-white/10 ${rtl ? "text-right" : ""} border-white/10 bg-white/5`}
                >
                  <div className="font-medium">{o.email ?? o.user_id.slice(0, 8)}</div>
                  <div className="text-xs opacity-80">{o.lat.toFixed(5)}, {o.lng.toFixed(5)}</div>
                </button>
              ))
            )}
          </div>

          <div className={`mt-3 flex items-center gap-2 ${rtl ? "flex-row-reverse" : ""}`}>
            <Button size="sm" variant="ghost" onClick={() => setFocusedUserId("me")}>{t(lang, "myLocation")}</Button>
            <Button size="sm" variant="ghost" onClick={() => setFocusedUserId(null)}>Reset</Button>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs">
            {error}
          </div>
        ) : null}
      </div>
    );
  }, [session, lang, tracking, error, others, rtl, email]);

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"}>
      <MapView lang={lang} theme={theme} my={my} others={others} focusedUserId={focusedUserId} />
      <div className="fixed left-0 right-0 top-[86px] z-40">
        <div className="mx-auto max-w-5xl px-3">
          <div className="mt-2">{controls}</div>
        </div>
      </div>
    </div>
  );
}
