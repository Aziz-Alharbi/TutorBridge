import React from 'react';

const Header = () => {
  return (
    <header className="bg-[#4c7ca6] px-5 py-2.5 border-b border-gray-300">
      <div className="flex items-center justify-between">
        <a className="text-white font-bold text-xl">TutorBridge</a>
        <nav>
          <div className="border-r-2 border-gray-300 mr-4"></div>
          <a href="/Home" className="text-white font-bold text-lg border-r-2 border-gray-300 pr-4 mr-4 hover:text-black transition-colors">
            Home
          </a>
          <a href="/Booking" className="text-white font-bold text-lg border-r-2 border-gray-300 pr-4 mr-4 hover:text-black transition-colors">
            Booking
          </a>
          <a href="/Progress" className="text-white font-bold text-lg border-r-2 border-gray-300 pr-4 mr-4 hover:text-black transition-colors">
            Progress
          </a>
          <a href="/Subscriptions" className="text-white font-bold text-lg border-r-2 border-gray-300 pr-4 mr-4 hover:text-black transition-colors">
            Subscriptions
          </a>
          <a href="/History" className="text-white font-bold text-lg border-r-2 border-gray-300 pr-4 mr-4 hover:text-black transition-colors">
            History
          </a>
          <a href="/Profile" className="text-white font-bold text-lg hover:text-black transition-colors">
            Profile
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;