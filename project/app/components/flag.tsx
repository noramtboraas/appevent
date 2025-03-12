"use client"

import { useState } from "react";
import Image from "next/image"

interface FlagProps{
    language: string;
}

const FlagComponent: React.FC<FlagProps> = () => {
    const [language, setLanguage] = useState<"english" | "portuguese">("english");

    const flagSrc: Record<string, string> = {
        english: "/flags/britain.png",
        portuguese: "/flags/portugal.png"
    };

    const toggleLanguage = () => {
        setLanguage((prev) => (prev === "english" ? "portuguese" : "english"))
    }
    
    return (
        <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-300 cursor-pointer 
                 transition-shadow duration-300 hover:shadow-[0px_4px_12px_rgba(0,0,0,0.6)]"
            onClick={toggleLanguage}
            >
            {flagSrc[language] ? (
            <Image src={flagSrc[language] || flagSrc["english"]} alt={'${language} flag'} width={40} height={40}/>
    ) : (
        <span>Flag not available</span>
    )}
        </div>

    )
}
export default FlagComponent;