"use client";

import Image from "next/image";
import { useLanguage } from "../context/LanguageContext";

/**
 * FlagComponent is a React functional component that displays a flag based on the current language.
 * It uses the `useLanguage` hook to get the current language and a function to toggle the language.
 * The component displays a flag image corresponding to the current language and allows the user to
 * switch languages by clicking on the flag.
 */

const FlagComponent: React.FC = () => {
  const {language, toggleLanguage} = useLanguage();

  // Maps language keys to corresponding image paths for flags
  const flagSrc: Record<string, string> = {
    english: "/flags/britain.png",
    portuguese: "/flags/portugal.png",
  };

  return (
    <div
      className="w-10 h-10 rounded-full overflow-hidden border border-gray-300 cursor-pointer 
                 transition-shadow duration-300 hover:shadow-[0px_4px_12px_rgba(0,0,0,0.6)]"
      onClick={toggleLanguage}
    >
      {flagSrc[language] ? (
        <Image src={flagSrc[language]} alt={`${language} flag`} width={40} height={40} />
      ) : (
        <span>Flag not available</span>
      )}
    </div>
  );
};

export default FlagComponent;
