"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SignedIn, SignedOut, UserButton, SignInButton, SignUpButton } from '@clerk/nextjs';

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();  // Initialize the useRouter hook from next/navigation

  const handleLoginClick = () => {
    router.push('/sign-in?redirect_url=/dashboard');  // Redirect to /dashboard when Login is clicked
  };

  const handleSignUpClick = () => {
    router.push('/sign-up?redirect_url=/dashboard');  // Redirect to /dashboard when Sign Up is clicked
  };
  return (
    <header className="flex justify-between items-center py-4 px-8 bg-[#020a10] sticky top-0 z-50">
      <div className="flex items-center">
        {/* Logo Image */}
  <a href="/Home">
    <img 
      src="/logo6.png" 
      alt="Medicine Insight Logo" 
      className="w-auto h-12 mr-2 cursor-pointer rounded-lg shadow-sm" 
    />
  </a>


       
      </div>

      {/* Desktop Navigation */}

    <nav className="hidden md:flex space-x-20 text-lg">
      {/* Link to the Features page */}
      <Link href="/features" legacyBehavior>
        <a className="text-white hover:text-[#02c9e3] transition duration-300">Features</a>
      </Link>
      {/* Link to another page in landing_pages */}
      <Link href="/how_it_works" legacyBehavior>
        <a className="text-white hover:text-[#02c9e3] transition duration-300">How It Works</a>
      </Link>

      <Link href="/about_us" legacyBehavior>
        <a className="text-white hover:text-[#02c9e3] transition duration-300">About Us</a>
      </Link>
    </nav>
      {/* Buttons */}
      <div className="hidden md:flex items-center space-x-4">
        <SignedOut>
          <SignInButton mode="modal">
            <button className="px-4 py-2 text-md text-white border border-white/20 bg-white/5 backdrop-blur-md rounded-md hover:bg-white hover:text-[#020a10] transition duration-300 shadow-[0_0_10px_rgba(255,255,255,0.1)]">
              Login
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="px-4 py-2 text-md text-white bg-[#02c9e3] rounded-md hover:bg-[#06f76b] hover:text-[#020a10] transition duration-300 shadow-[0_0_15px_rgba(2,201,227,0.4)]">
              Sign Up
            </button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <Link href="/dashboard" className="px-4 py-2 text-md text-white bg-white/10 backdrop-blur-md rounded-md hover:bg-white/20 transition duration-300">
            Dashboard
          </Link>
          <div className="ml-2">
            <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-10 h-10 border border-[#02c9e3] shadow-[0_0_10px_rgba(2,201,227,0.5)]" } }} />
          </div>
        </SignedIn>
      </div>

      {/* Mobile Menu Button */}
      <button
        className="md:hidden text-white focus:outline-none "
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <nav className="absolute top-16 left-0 w-full bg-[#020a10]/95 backdrop-blur-xl border-b border-white/10 flex flex-col items-center space-y-6 py-6 md:hidden">
          <a href="/features" className="text-white hover:text-[#02c9e3] transition duration-300">Features</a>
          <a href="/how_it_works" className="text-white hover:text-[#02c9e3] transition duration-300">How It Works</a>
          <a href="/about_us" className="text-white hover:text-[#02c9e3] transition duration-300">About Us</a>
          <div className="flex flex-col space-y-4 items-center">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="w-40 px-4 py-2 text-md text-white border border-white/20 bg-white/5 backdrop-blur-md rounded-md hover:bg-white hover:text-[#020a10] transition duration-300">
                  Login
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="w-40 px-4 py-2 text-md text-white bg-[#02c9e3] rounded-md hover:bg-[#06f76b] hover:text-[#020a10] transition duration-300">
                  Sign Up
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard" className="w-40 px-4 py-2 text-center text-md text-white bg-white/10 backdrop-blur-md rounded-md hover:bg-white/20 transition duration-300">
                Dashboard
              </Link>
              <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "w-10 h-10 border border-[#02c9e3]" } }} />
            </SignedIn>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;
