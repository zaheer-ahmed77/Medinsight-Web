'use client';
import React from 'react';
import { IoHome } from 'react-icons/io5';
import { IoIosPeople, IoMdBookmarks } from 'react-icons/io';
import { MdOutlineHistory, MdOutlineHelpOutline } from 'react-icons/md';
import { CiLogout } from 'react-icons/ci';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { UserButton, useClerk } from '@clerk/nextjs';

function SideBar({ isOpen, onClose }) {
  const Menu = [
    { id: '1', name: 'Dashboard', icon: <IoHome />, path: '/dashboard' },
    { id: '2', name: 'Saved Medicines', icon: <IoMdBookmarks />, path: '/dashboard/saved' },
    { id: '3', name: 'Search History', icon: <MdOutlineHistory />, path: '/dashboard/history' },
    { id: '4', name: 'Support/Help', icon: <MdOutlineHelpOutline />, path: '/dashboard/help' },
    { id: '5', name: 'About Us', icon: <IoIosPeople />, path: '/dashboard/about_us' },
    { id: '6', name: 'Logout', icon: <CiLogout />, path: 'logout' },
  ];

  const path = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();

  return (
    <>
      {/* Sidebar Container */}
      <div
        className={`fixed inset-y-0 left-0 w-72 bg-[#05111d] border-r border-[#1a2f4c] transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 z-50 md:translate-x-0 md:static flex flex-col h-full`}
      >
        {/* Close Button (Mobile only) */}
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white text-2xl absolute top-4 right-4 md:hidden focus:outline-none"
        >
          ✖
        </button>

        {/* Logo */}
        <div className="flex items-center justify-center p-6 mt-4 md:mt-0">
          <Image src="/logo6.png" width={150} height={50} alt="MedInsight Logo" className="w-auto h-12" />
        </div>

        {/* Separator */}
        <div className="mx-6 border-t border-[#1a2f4c] mb-6"></div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto px-4">
          <ul className="space-y-2">
            {Menu.map((item) => {
              const isActive = path === item.path;
              return (
                <li
                  key={item.id}
                  onClick={() => {
                    if (item.name === 'Logout') {
                      signOut(() => router.push('/'));
                    } else {
                      router.push(item.path);
                      if (onClose) onClose(); // Close sidebar on mobile
                    }
                  }}
                  className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium cursor-pointer transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-[#02c9e3]/20 to-transparent text-[#02c9e3] border-l-4 border-[#02c9e3]'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className={`text-2xl transition-colors ${isActive ? 'text-[#02c9e3]' : 'text-gray-500 group-hover:text-white'}`}>
                    {item.icon}
                  </div>
                  <span className="text-[15px]">{item.name}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* User Button at the Bottom for Mobile */}
        <div className="p-6 mt-auto border-t border-[#1a2f4c] md:hidden flex items-center justify-between">
          <span className="text-gray-300 font-medium">Your Account</span>
          <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-10 h-10 border border-[#02c9e3]" } }} />
        </div>
      </div>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        ></div>
      )}
    </>
  );
}

export default SideBar;
