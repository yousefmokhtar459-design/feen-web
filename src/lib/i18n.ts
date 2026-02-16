export type Lang = "ar" | "en";

const dict = {
  en: {
    appName: "Feen",
    tagline: "Find • Share • Track — in real time",
    signIn: "Sign in with Google",
    signOut: "Sign out",
    map: "Map",
    sharing: "Sharing",
    myLocation: "My location",
    startLive: "Start live location",
    stopLive: "Stop live location",
    accuracy: "Accuracy",
    updated: "Updated",
    shareWith: "Share with (by email)",
    addViewer: "Add viewer",
    viewers: "Viewers",
    remove: "Remove",
    youAreSharingWith: "You are sharing your live location with:",
    toSeeOthers: "To see someone’s location, they must share with your email.",
    theme: "Theme",
    dark: "Dark",
    light: "Light",
    language: "Language",
    arabic: "Arabic",
    english: "English",
    needAuth: "Please sign in to use Feen.",
    permissionNeeded: "Location permission is required.",
    geoNotSupported: "Geolocation is not supported by this browser."
  },
  ar: {
    appName: "فين",
    tagline: "اعرف • شارك • اتتبّع — لايف",
    signIn: "تسجيل بجوجل",
    signOut: "تسجيل خروج",
    map: "الخريطة",
    sharing: "المشاركة",
    myLocation: "موقعي",
    startLive: "ابدأ لايف لوكيشن",
    stopLive: "ايقاف اللايف",
    accuracy: "الدقة",
    updated: "آخر تحديث",
    shareWith: "شارك مع (بالإيميل)",
    addViewer: "إضافة",
    viewers: "المشاهدين",
    remove: "حذف",
    youAreSharingWith: "إنت مشارك اللايف لوكيشن مع:",
    toSeeOthers: "علشان تشوف حد، لازم هو يشارك مع إيميلك.",
    theme: "المظهر",
    dark: "داكن",
    light: "فاتح",
    language: "اللغة",
    arabic: "عربي",
    english: "English",
    needAuth: "سجّل دخول علشان تستخدم فين.",
    permissionNeeded: "لازم تسمح باللوكيشن.",
    geoNotSupported: "المتصفح مش بيدعم تحديد الموقع."
  }
} as const;

export function t(lang: Lang, key: keyof typeof dict.en) {
  return dict[lang][key] ?? dict.en[key];
}

export function getInitialLang(): Lang {
  const saved = localStorage.getItem("feen_lang");
  if (saved === "ar" || saved === "en") return saved;
  const nav = navigator.language?.toLowerCase() || "en";
  return nav.startsWith("ar") ? "ar" : "en";
}
