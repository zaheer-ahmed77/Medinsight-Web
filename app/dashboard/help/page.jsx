"use client";
import React, { useState } from 'react';

function HowItWorksPage() {
  const [query, setQuery] = useState("");

  const handleSearchChange = (e) => {
    setQuery(e.target.value);
  };

  return (
    <div className="bg-[#020a10] px-4 py-8 min-h-screen text-gray-300">
      <div className="max-w-5xl mx-auto bg-[#05111d]/80 backdrop-blur-md border border-[#1a2f4c] shadow-[0_4px_30px_rgba(0,0,0,0.5)] rounded-2xl p-8 lg:p-12">
        {/* Page Title */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 text-center sm:text-5xl bg-gradient-to-r from-[#02c9e3] to-[#06f76b] text-transparent bg-clip-text">
            How MedInsight Works
          </h1>
          <p className=" text-gray-400 text-lg sm:text-xl">
            Learn how to use MedInsight to search for medicine information easily.
          </p>
        </header>

        {/* Search Feature */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-center sm:text-3xl bg-gradient-to-r from-[#02c9e3] to-[#06f76b] text-transparent bg-clip-text">Search Medicine</h2>
          <p className="text-gray-400 mb-4 text-center sm:text-lg">
            To fetch detailed information about any medicine, follow these steps:
          </p>
          <ul className="list-disc list-inside text-gray-300 mt-2 space-y-2 sm:text-lg max-w-2xl mx-auto">
            <li>Enter the name of the medicine in the search bar.</li>
            <li>Get comprehensive details like side effects, uses, formulas, and more.</li>
          </ul>
        </section>

        {/* Additional Note */}
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-center sm:text-3xl bg-gradient-to-r from-[#02c9e3] to-[#06f76b] text-transparent bg-clip-text">Note</h2>
          <p className="text-gray-400 text-center sm:text-lg max-w-2xl mx-auto">
            MedInsight helps provide information, but it is not a substitute for professional medical advice.
          </p>
        </section>
      </div>
    </div>
  );
}

export default HowItWorksPage;
