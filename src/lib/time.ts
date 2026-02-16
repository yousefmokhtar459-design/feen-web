export function formatUpdated(ts: string | null, lang: "ar" | "en") {
  if (!ts) return "-";
  const d = new Date(ts);
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "short"
  }).format(d);
}
