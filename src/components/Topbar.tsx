import { Link, useLocation } from "react-router-dom";
import { Button } from "./Button";
import { Chip } from "./Chip";
import type { Lang } from "../lib/i18n";
import { t } from "../lib/i18n";

type Props = {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  email?: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
};

export function Topbar({ lang, setLang, theme, setTheme, email, onSignIn, onSignOut }: Props) {
  const loc = useLocation();
  const active = (path: string) => (loc.pathname === path ? "bg-white/10 border-white/25" : "bg-white/5 border-white/10");
  const rtl = lang === "ar";
  return (
    <div className="fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto max-w-5xl px-3 pt-3">
        <div className="glass rounded-2xl px-3 py-2 flex items-center justify-between gap-3">
          <div className={`flex items-center gap-3 ${rtl ? "flex-row-reverse" : ""}`}>
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-2xl bg-indigo-500/90 grid place-items-center font-black">F</div>
              <div className={`${rtl ? "text-right" : ""}`}>
                <div className="font-semibold leading-4">{t(lang, "appName")}</div>
                <div className="text-xs text-slate-300 light:text-slate-600">{t(lang, "tagline")}</div>
              </div>
            </div>

            <div className={`hidden sm:flex items-center gap-2 ${rtl ? "flex-row-reverse" : ""}`}>
              <Link to="/" className={`px-3 py-2 rounded-xl border text-sm ${active("/")}`}>{t(lang, "map")}</Link>
              <Link to="/sharing" className={`px-3 py-2 rounded-xl border text-sm ${active("/sharing")}`}>{t(lang, "sharing")}</Link>
            </div>
          </div>

          <div className={`flex items-center gap-2 ${rtl ? "flex-row-reverse" : ""}`}>
            <Chip>
              <span className="opacity-80">{t(lang, "theme")}:</span>
              <button className="underline" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? t(lang, "dark") : t(lang, "light")}
              </button>
            </Chip>
            <Chip>
              <span className="opacity-80">{t(lang, "language")}:</span>
              <button
                className="underline"
                onClick={() => {
                  const next = lang === "ar" ? "en" : "ar";
                  setLang(next);
                }}
              >
                {lang === "ar" ? t(lang, "english") : t(lang, "arabic")}
              </button>
            </Chip>

            {email ? (
              <div className={`hidden md:flex items-center gap-2 ${rtl ? "flex-row-reverse" : ""}`}>
                <span className="text-xs opacity-80">{email}</span>
                <Button variant="ghost" size="sm" onClick={onSignOut}>{t(lang, "signOut")}</Button>
              </div>
            ) : (
              <Button size="sm" onClick={onSignIn}>{t(lang, "signIn")}</Button>
            )}
          </div>
        </div>

        <div className="sm:hidden mt-2 flex gap-2">
          <Link to="/" className={`flex-1 text-center px-3 py-2 rounded-xl border text-sm ${active("/")}`}>{t(lang, "map")}</Link>
          <Link to="/sharing" className={`flex-1 text-center px-3 py-2 rounded-xl border text-sm ${active("/sharing")}`}>{t(lang, "sharing")}</Link>
        </div>
      </div>
    </div>
  );
}
