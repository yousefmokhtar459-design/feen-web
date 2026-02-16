import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type { Lang } from "../lib/i18n";
import { t } from "../lib/i18n";
import { Button } from "../components/Button";

type ShareRow = { owner_id: string; viewer_email: string; created_at: string };

export function SharingPage({ lang, session }: { lang: Lang; session: Session | null }) {
  const [viewerEmail, setViewerEmail] = useState("");
  const [rows, setRows] = useState<ShareRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const rtl = lang === "ar";

  async function load() {
    if (!session?.user?.id) return;
    const { data, error } = await supabase
      .from("location_shares")
      .select("owner_id, viewer_email, created_at")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setRows((data ?? []) as any);
  }

  useEffect(() => {
    load();
  }, [session?.user?.id]);

  async function add() {
    setError(null);
    const email = viewerEmail.trim().toLowerCase();
    if (!email) return;

    const { error } = await supabase.from("location_shares").insert({
      owner_id: session?.user?.id,
      viewer_email: email
    });

    if (error) setError(error.message);
    else {
      setViewerEmail("");
      load();
    }
  }

  async function remove(email: string) {
    setError(null);
    const { error } = await supabase
      .from("location_shares")
      .delete()
      .eq("owner_id", session?.user?.id)
      .eq("viewer_email", email);

    if (error) setError(error.message);
    else load();
  }

  if (!session) {
    return (
      <div className="pt-[110px] mx-auto max-w-5xl px-3" dir={rtl ? "rtl" : "ltr"}>
        <div className="glass rounded-2xl p-4 text-sm">{t(lang, "needAuth")}</div>
      </div>
    );
  }

  return (
    <div className="pt-[110px] mx-auto max-w-5xl px-3" dir={rtl ? "rtl" : "ltr"}>
      <div className={`glass rounded-2xl p-4 ${rtl ? "text-right" : ""}`}>
        <div className="font-semibold text-lg">{t(lang, "sharing")}</div>
        <div className="text-sm opacity-80 mt-1">{t(lang, "youAreSharingWith")}</div>

        <div className={`mt-4 flex gap-2 ${rtl ? "flex-row-reverse" : ""}`}>
          <input
            value={viewerEmail}
            onChange={(e) => setViewerEmail(e.target.value)}
            placeholder={t(lang, "shareWith")}
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
          />
          <Button onClick={add}>{t(lang, "addViewer")}</Button>
        </div>

        {error ? (
          <div className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs">{error}</div>
        ) : null}

        <div className="mt-5 space-y-2">
          {rows.length === 0 ? (
            <div className="text-sm opacity-70">—</div>
          ) : (
            rows.map((r) => (
              <div key={r.viewer_email} className={`flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 ${rtl ? "flex-row-reverse" : ""}`}>
                <div>
                  <div className="font-medium text-sm">{r.viewer_email}</div>
                  <div className="text-xs opacity-70">{new Date(r.created_at).toLocaleString(lang === "ar" ? "ar-EG" : "en-US")}</div>
                </div>
                <Button size="sm" variant="danger" onClick={() => remove(r.viewer_email)}>{t(lang, "remove")}</Button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className={`mt-3 text-xs opacity-75 ${rtl ? "text-right" : ""}`}>
        ✅ {t(lang, "toSeeOthers")}
      </div>
    </div>
  );
}
