"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Represents the supported languages in the app
type Language = "english" | "portuguese";

interface LanguageContextProps {
  language: Language; // Current language
  toggleLanguage: () => void; // Method to change language
}

// Context to provide language state and toggle function
const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

// Provides the language context to its children
export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("language") as Language) || "english";
    }
    return "english";
  });

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "english" ? "portuguese" : "english"));
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to consume the language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
};
