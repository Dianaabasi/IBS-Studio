"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type LanguageCode = "en" | "ko" | "es" | "fr";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", flag: "🇺🇸" },
  { code: "ko", label: "Korean", nativeLabel: "한국어", flag: "🇰🇷" },
  { code: "es", label: "Spanish", nativeLabel: "Español", flag: "🇪🇸" },
  { code: "fr", label: "French", nativeLabel: "Français", flag: "🇫🇷" },
];

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.bible": "Bible",
    "nav.studyStudio": "Study Studio",
    "nav.myStudies": "My Studies",
    "nav.donate": "Donate",
    "nav.myProfile": "My Profile",
    "nav.language": "Language",
    "nav.logout": "Logout",

    // Dashboard
    "dashboard.greetingMorning": "Good morning",
    "dashboard.greetingAfternoon": "Good afternoon",
    "dashboard.greetingEvening": "Good evening",
    "dashboard.subtitle": "Track your inductive study journey across all 66 books of Scripture.",
    "dashboard.resumeStudio": "Resume Studio",
    "dashboard.versesObserved": "Verses Observed",
    "dashboard.versesObservedSub": "+18% this month",
    "dashboard.activeStudy": "Active Study",
    "dashboard.activeStudySub": "Observation Phase",
    "dashboard.studyTime": "Time Studied",
    "dashboard.studyTimeSub": "this week",
    "dashboard.studyStreak": "Day Streak",
    "dashboard.studyStreakSub": "Best: 21 days",
    "dashboard.chartTitle": "Your Inductive Study Week",
    "dashboard.chartSubtitle": "Daily Scripture reading & inductive observation minutes",
    "dashboard.activeCardTitle": "Current Study Focus",
    "dashboard.openStudio": "Open in Studio",
    "dashboard.scriptureLibrary": "Scripture Library (66 Books)",
    "dashboard.scriptureLibrarySub": "Select any biblical book to begin observation, cross-referencing, and hermeneutical study.",

    // Language modal
    "modal.language.title": "Select Interface Language",
    "modal.language.subtitle": "Choose your preferred language for the entire IBS Studio interface.",
    "modal.language.save": "Apply Language",

    // Logout modal
    "modal.logout.title": "Sign Out of IBS Studio?",
    "modal.logout.desc": "Are you sure you want to log out? Your inductive observation notes, highlights, and study history remain safely synced to your account.",
    "modal.logout.cancel": "Cancel",
    "modal.logout.confirm": "Yes, Sign Out",

    // Common
    "common.close": "Close",
    "common.save": "Save Changes",
    "common.chapters": "Chapters",
    "common.all": "All",
    "common.ot": "Old Testament",
    "common.nt": "New Testament",
  },
  ko: {
    // Navigation
    "nav.dashboard": "대시보드",
    "nav.bible": "성경",
    "nav.studyStudio": "성경 연구소",
    "nav.myStudies": "내 성경 연구",
    "nav.donate": "후원하기",
    "nav.myProfile": "내 프로필",
    "nav.language": "언어 설정",
    "nav.logout": "로그아웃",

    // Dashboard
    "dashboard.greetingMorning": "좋은 아침입니다",
    "dashboard.greetingAfternoon": "좋은 오후입니다",
    "dashboard.greetingEvening": "편안한 저녁입니다",
    "dashboard.subtitle": "성경 66권 전체에 걸친 귀납적 성경 연구 여정을 확인하세요.",
    "dashboard.resumeStudio": "연구실로 이동",
    "dashboard.versesObserved": "관찰한 구절",
    "dashboard.versesObservedSub": "지난주 대비 +18%",
    "dashboard.activeStudy": "진행 중인 연구",
    "dashboard.activeStudySub": "관찰 단계 (Observation)",
    "dashboard.studyTime": "연구 시간",
    "dashboard.studyTimeSub": "이번 주",
    "dashboard.studyStreak": "연속 연구일",
    "dashboard.studyStreakSub": "최고 기록: 21일",
    "dashboard.chartTitle": "이번 주 귀납적 성경 연구",
    "dashboard.chartSubtitle": "일별 성경 읽기 및 귀납적 관찰 시간 (분 단위)",
    "dashboard.activeCardTitle": "현재 집중 연구 본문",
    "dashboard.openStudio": "연구실 열기",
    "dashboard.scriptureLibrary": "성경 66권 라이브러리",
    "dashboard.scriptureLibrarySub": "원하는 성경 책을 선택하여 관찰, 원어 대조, 귀납적 묵상을 시작하세요.",

    // Language modal
    "modal.language.title": "사용 언어 선택",
    "modal.language.subtitle": "IBS Studio 웹 애플리케이션 전체에 적용할 기본 언어를 선택하세요.",
    "modal.language.save": "언어 적용",

    // Logout modal
    "modal.logout.title": "IBS Studio에서 로그아웃하시겠습니까?",
    "modal.logout.desc": "로그아웃하시겠습니까? 작성하신 귀납적 관찰 노트와 하이라이트는 계정에 안전하게 보관됩니다.",
    "modal.logout.cancel": "취소",
    "modal.logout.confirm": "로그아웃 확인",

    // Common
    "common.close": "닫기",
    "common.save": "저장",
    "common.chapters": "장",
    "common.all": "전체",
    "common.ot": "구약 성경",
    "common.nt": "신약 성경",
  },
  es: {
    // Navigation
    "nav.dashboard": "Panel de Control",
    "nav.bible": "Biblia",
    "nav.studyStudio": "Estudio Bíblico",
    "nav.myStudies": "Mis Estudios",
    "nav.donate": "Donar",
    "nav.myProfile": "Mi Perfil",
    "nav.language": "Idioma",
    "nav.logout": "Cerrar sesión",

    // Dashboard
    "dashboard.greetingMorning": "Buenos días",
    "dashboard.greetingAfternoon": "Buenas tardes",
    "dashboard.greetingEvening": "Buenas noches",
    "dashboard.subtitle": "Sigue tu estudio bíblico inductivo a través de los 66 libros de las Escrituras.",
    "dashboard.resumeStudio": "Reanudar Estudio",
    "dashboard.versesObserved": "Versículos Observados",
    "dashboard.versesObservedSub": "+18% este mes",
    "dashboard.activeStudy": "Estudio Activo",
    "dashboard.activeStudySub": "Fase de Observación",
    "dashboard.studyTime": "Tiempo de Estudio",
    "dashboard.studyTimeSub": "esta semana",
    "dashboard.studyStreak": "Racha de Estudio",
    "dashboard.studyStreakSub": "Mejor: 21 días",
    "dashboard.chartTitle": "Tu Semana de Estudio Inductivo",
    "dashboard.chartSubtitle": "Minutos diarios de lectura e investigación bíblica",
    "dashboard.activeCardTitle": "Enfoque de Estudio Actual",
    "dashboard.openStudio": "Abrir Estudio",
    "dashboard.scriptureLibrary": "Biblioteca Bíblica (66 Libros)",
    "dashboard.scriptureLibrarySub": "Selecciona cualquier libro bíblico para comenzar tu observación y análisis hermenéutico.",

    // Language modal
    "modal.language.title": "Seleccionar Idioma",
    "modal.language.subtitle": "Elige el idioma preferido para toda la interfaz de IBS Studio.",
    "modal.language.save": "Aplicar Idioma",

    // Logout modal
    "modal.logout.title": "¿Cerrar sesión en IBS Studio?",
    "modal.logout.desc": "¿Estás seguro de que deseas cerrar sesión? Tus notas inductivas y destacados están respaldados de forma segura.",
    "modal.logout.cancel": "Cancelar",
    "modal.logout.confirm": "Sí, Cerrar sesión",

    // Common
    "common.close": "Cerrar",
    "common.save": "Guardar",
    "common.chapters": "Capítulos",
    "common.all": "Todos",
    "common.ot": "Antiguo Testamento",
    "common.nt": "Nuevo Testamento",
  },
  fr: {
    // Navigation
    "nav.dashboard": "Tableau de bord",
    "nav.bible": "Bible",
    "nav.studyStudio": "Studio d'Étude",
    "nav.myStudies": "Mes Études",
    "nav.donate": "Faire un don",
    "nav.myProfile": "Mon Profil",
    "nav.language": "Langue",
    "nav.logout": "Déconnexion",

    // Dashboard
    "dashboard.greetingMorning": "Bonjour",
    "dashboard.greetingAfternoon": "Bon après-midi",
    "dashboard.greetingEvening": "Bonsoir",
    "dashboard.subtitle": "Suivez votre parcours d'étude biblique inductive à travers les 66 livres de l'Écriture.",
    "dashboard.resumeStudio": "Reprendre l'étude",
    "dashboard.versesObserved": "Versets Observés",
    "dashboard.versesObservedSub": "+18% ce mois-ci",
    "dashboard.activeStudy": "Étude Active",
    "dashboard.activeStudySub": "Phase d'Observation",
    "dashboard.studyTime": "Temps d'Étude",
    "dashboard.studyTimeSub": "cette semaine",
    "dashboard.studyStreak": "Série de Jours",
    "dashboard.studyStreakSub": "Record : 21 jours",
    "dashboard.chartTitle": "Votre Semaine d'Étude Inductive",
    "dashboard.chartSubtitle": "Minutes quotidiennes de lecture et d'observation biblique",
    "dashboard.activeCardTitle": "Passage en Cours d'Étude",
    "dashboard.openStudio": "Ouvrir dans le Studio",
    "dashboard.scriptureLibrary": "Bibliothèque Biblique (66 Livres)",
    "dashboard.scriptureLibrarySub": "Choisissez n'importe quel livre biblique pour commencer l'observation et l'analyse herméneutique.",

    // Language modal
    "modal.language.title": "Choisir la Langue",
    "modal.language.subtitle": "Choisissez la langue de l'interface pour l'ensemble d'IBS Studio.",
    "modal.language.save": "Appliquer la Langue",

    // Logout modal
    "modal.logout.title": "Se déconnecter d'IBS Studio ?",
    "modal.logout.desc": "Êtes-vous sûr de vouloir vous déconnecter ? Vos notes inductives et vos surlignages restent sauvegardés en toute sécurité.",
    "modal.logout.cancel": "Annuler",
    "modal.logout.confirm": "Oui, Se déconnecter",

    // Common
    "common.close": "Fermer",
    "common.save": "Enregistrer",
    "common.chapters": "Chapitres",
    "common.all": "Tous",
    "common.ot": "Ancien Testament",
    "common.nt": "Nouveau Testament",
  },
};

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  currentOption: LanguageOption;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "ibs_language_preference";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode;
      if (saved && (saved === "en" || saved === "ko" || saved === "es" || saved === "fr")) {
        setLanguageState(saved);
      }
    } catch {
      // LocalStorage unavailable
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const t = (key: string, fallback?: string): string => {
    const langDict = TRANSLATIONS[language] || TRANSLATIONS.en;
    if (langDict[key]) return langDict[key];
    const enDict = TRANSLATIONS.en;
    if (enDict[key]) return enDict[key];
    return fallback || key;
  };

  const currentOption =
    SUPPORTED_LANGUAGES.find((opt) => opt.code === language) ||
    SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentOption,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
