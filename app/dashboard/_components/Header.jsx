'use client';
import { UserButton } from '@clerk/nextjs';
import React, { useState } from 'react';
import { IoMenu } from 'react-icons/io5';

function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // State to toggle the sidebar (could emit event if needed, but handled by Layout mostly. For now, this just toggles local state which we might not need if layout handles it)

  return (
    <div className="flex items-center justify-between p-4 md:p-6 bg-transparent">
      {/* Menu Button for Mobile */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="md:hidden text-white text-2xl p-2 rounded-full hover:bg-white/10 transition"
      >
        <IoMenu />
      </button>

      {/* Medicine Insights Text */}
      <h1 className="text-xl md:text-3xl font-bold font-sans text-transparent bg-clip-text bg-gradient-to-r from-white via-[#02c9e3] to-[#06f76b] text-center flex-grow md:text-left">
        MedInsight Dashboard
      </h1>

      {/* User Button and Account Info */}
      <div className="hidden md:flex items-center space-x-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2 backdrop-blur-sm shadow-sm">
        <span className="text-gray-300 text-sm font-medium">Your Account</span>
        <UserButton appearance={{ elements: { avatarBox: "w-8 h-8 border border-[#02c9e3]" } }} />
      </div>
    </div>
  );
}

export default Header;
