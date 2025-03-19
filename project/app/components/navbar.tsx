"use client";

import Link from "next/link";
import {
  FaHome,
  FaClipboardList,
  FaCalendarAlt,
  FaPlusCircle,
  FaUserAlt,
  FaEnvelopeOpenText,
  FaSearch,
  FaCompass,
} from "react-icons/fa";
import { RiAdminFill } from "react-icons/ri";
import useAuth from "../hooks/useAuth";
import { useState, useEffect } from "react";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

const Header = () => {
  const { user } = useAuth(); // Anta at useAuth() gir brukerens data
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const {language} = useLanguage();

  useEffect(() => {
    if (user && user.isSuperAdmin) {
      setIsSuperAdmin(user.isSuperAdmin); // Sett til true hvis brukeren er superadmin
    } else {
      setIsSuperAdmin(false); // Ellers sett det til false
    }
  }, [user]);

  return (
    <header className="bg-blue-600 text-white w-full fixed top-0 left-0 z-10 h-16">
      <nav className="flex justify-start items-center h-full w-full">
        {/* Home */}
        <Link
          href="/events"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaHome size={20} />
          {translations[language].home}
        </Link>

        {/* Created events */}
        <Link
          href="/created_events"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaClipboardList size={20} />
          {translations[language].createdevents}
        </Link>

        {/* Attending Events */}
        <Link
          href="/attending_events"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaCalendarAlt size={20} />
          {translations[language].attendingevents}
        </Link>

        {/* Create Event */}
        <Link
          href="/create_event"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaPlusCircle size={20} />
          {translations[language].createevent}
        </Link>

        {/* Discover Events */}
        <Link
          href="/discover"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaSearch size={20} />
          {translations[language].discover}
        </Link>
        {/* Admin and Profile in a separate div that is moved to the right */}
        <div className="ml-auto flex h-full">
          {isSuperAdmin && ( //checks if user is superadmin, if superadmin makes tab visible
            <Link
              href="/superadmin"
              className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
            >
              <RiAdminFill size={20} />
              {translations[language].admin}
              </Link>
          )}
          <Link
            href="/invited_events"
            className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
          >
            <FaEnvelopeOpenText size={20} />
            {translations[language].invitations}
            </Link>
          <Link
            href="/profile"
            className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
          >
            <FaUserAlt size={20} />
            {translations[language].profile}
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Header;
