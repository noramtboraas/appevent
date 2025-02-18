'use client';

import Link from 'next/link';

const Header = () => {
  return (
    <header className="bg-blue-600 text-white w-full fixed top-0 left-0 z-10 h-16">
      <nav className="flex justify-start items-center h-full"> 
        <Link 
          href="/events" 
          className="h-full flex items-center px-6 transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          Home
        </Link>
        <div className="flex space-x-100 h-full flex-grow">
          {["My events", "Attending events", "Profile"].map((text, index) => (
            <Link 
              key={index} 
              href={`/${text.toLowerCase().replace(" ", "_")}`} 
              className="h-full flex items-center px-6 transition-colors duration-200 hover:bg-white hover:text-blue-600"
            >
              {text}
            </Link>
          ))}
        </div>
        <Link 
          href="/createEvent" 
          className="h-full flex items-center px-6 transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          Create Event
        </Link>
        <Link 
          href="/login" 
          className="h-full flex items-center px-6 transition-colors duration-200 hover:bg-white hover:text-blue-600"
        >
          Logout
        </Link>
      </nav>
    </header>
  );
};

export default Header;