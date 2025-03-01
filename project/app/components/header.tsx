"use client";

import Link from "next/link";
import { FaHome, FaClipboardList, FaCalendarAlt, FaPlusCircle, FaUserAlt } from "react-icons/fa"; 

const Header = () => {
  return (
    <header className="bg-blue-600 text-white w-full fixed top-0 left-0 z-10 h-16">
      <nav className="flex justify-start items-center h-full w-full">
        {/* Home */}
        <Link
          href="/events"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaHome size={20} />
          Home
        </Link>

        {/* My Events */}
        <Link
          href="/my_events"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaClipboardList size={20} />
          My Events
        </Link>

        {/* Attending Events */}
        <Link
          href="/attending_events"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaCalendarAlt size={20} /> 
          Attending Events
        </Link>

        {/* Create Event */}
        <Link
          href="/create_event"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          <FaPlusCircle size={20} />
          Create Event
        </Link>

        {/* Profile (pushed to the right) */}
        <Link
          href="/superadmin"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600 ml-auto"
        >
          <FaUserAlt size={20} />
          Admin
        </Link>
        {/* Profile (pushed to the right) */}
        <Link
          href="/profile"
          className="h-full flex items-center px-6 gap-2 font-bold transition-colors duration-200 hover:bg-white hover:text-blue-600 ml-auto"
        >
          <FaUserAlt size={20} />
          Profile
        </Link>
      </nav>
    </header>
  );
};

export default Header;


