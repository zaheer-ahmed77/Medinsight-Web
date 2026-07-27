import React from 'react';
import SideBar from './_components/SideBar';
import Header from './_components/Header';

function Dashboardlayout({ children }) {
  return (
    <div className="flex h-screen bg-[#020a10] overflow-hidden text-gray-300">
      {/* Sidebar - Desktop */}
      <div className="hidden md:block w-72 flex-shrink-0 border-r border-[#1a2f4c] bg-[#05111d]">
        <SideBar />
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <div className="sticky top-0 z-40 bg-[#05111d]/80 backdrop-blur-md border-b border-[#1a2f4c] shadow-sm">
          <Header />
        </div>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboardlayout;
