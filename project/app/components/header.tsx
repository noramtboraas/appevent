'use client';

import Link from 'next/link';

const Header = () => {
  return (
    <header className="bg-gray-800 text-white p-4 w-full fixed top-0 left-0 z-10">
      <nav className="flex justify-between">
        <div className="flex space-x-4">
          <Link href="/home" className="text-lg">
            Home
          </Link>
          <Link href="/profile" className="text-lg">
            Profile
          </Link>
          <Link href="/eventlist" className="text-lg">
            Events
          </Link>
          <Link href="/eventmain" className="text-lg">
            Event 
          </Link>
        </div>

        <div className="flex space-x-4">
          <Link href="/login" className="text-lg">
            Logout
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Header;




