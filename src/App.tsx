import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import type { Lang } from "./lib/i18n";
import { getInitialLang } from "./lib/i18n";
import { Topbar } from "./components/Topbar";
import { MapPage } from "./pages/MapPage";
import { SharingPage } from "./pages/SharingPage";

function applyTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [lang, setLang] = useState<Lang>(() => getInitialLang());
  const [theme, setTheme] = useState<"dark" | "light">(() => (localStorage.getItem("feen_theme") === "light" ? "light" : "dark"));

  useEffect(() => {
    localStorage.setItem("feen_lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("feen_theme", theme);
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => setSession(sess));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signIn() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin
      }
    });
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  const email = useMemo(() => session?.user?.email ?? null, [session]);

  return (
    <BrowserRouter>
      <Topbar
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
        email={email}
        onSignIn={signIn}
        onSignOut={signOut}
      />

      <Routes>
        <Route path="/" element={<MapPage lang={lang} theme={theme} session={session} />} />
        <Route path="/sharing" element={<SharingPage lang={lang} session={session} />} />
      </Routes>
    </BrowserRouter>
  );
}
