'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { MdOutlineHistory, MdSearch } from 'react-icons/md';
import { IoMdBookmarks } from 'react-icons/io';
import ReactMarkdown from 'react-markdown';

export default function MedicineSearch() {
  const { user } = useUser();
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setRecentSearches(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch history', error);
    }
  };

  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) {
      setResponse('Please enter a valid query.');
      return;
    }

    setQuery(searchQuery);
    setLoading(true);
    setResponse('');
    setIsSaved(false);

    try {
      const res = await fetch('/api/medicine_search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      const data = await res.json();

      if (res.ok) {
        setResponse(data.data);
        fetchHistory(); // Refresh history after search
      } else {
        setResponse(data.error || 'An unknown error occurred.');
      }
    } catch (error) {
      console.error('Error:', error);
      setResponse('An error occurred while processing your request.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleSaveMedicine = async () => {
    if (!response || !query) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineName: query,
          details: response,
        }),
      });
      if (res.ok) {
        setIsSaved(true);
      }
    } catch (error) {
      console.error('Failed to save medicine:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col space-y-8 pb-12">
      {/* Greeting Section */}
      <div className="flex flex-col mb-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-2">
          Welcome back, {user?.firstName || 'User'} 👋
        </h1>
        <p className="text-gray-400 text-lg">
          What medicine would you like to know about today?
        </p>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Search & Response */}
        <div className="lg:col-span-2 space-y-8">
          {/* Search Box */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <MdSearch className="h-6 w-6 text-gray-400 group-focus-within:text-[#02c9e3] transition-colors" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search by brand name or formula (e.g. Panadol, Paracetamol)"
              className="w-full py-4 pl-12 pr-32 text-lg bg-[#05111d]/50 text-white placeholder-gray-500 border border-[#1a2f4c] rounded-2xl focus:outline-none focus:border-[#02c9e3] focus:ring-1 focus:ring-[#02c9e3] shadow-lg transition-all backdrop-blur-sm"
            />
            <button
              onClick={() => handleSearch(query)}
              className="absolute right-2 top-2 bottom-2 px-6 bg-gradient-to-r from-[#02c9e3] to-[#01a2b8] rounded-xl text-white font-semibold hover:shadow-[0_0_15px_rgba(2,201,227,0.4)] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>

          {/* Response Area */}
          <div className="bg-[#05111d]/80 backdrop-blur-md border border-[#1a2f4c] rounded-3xl p-6 md:p-8 min-h-[300px] flex flex-col shadow-xl">
            {loading ? (
              <div className="flex flex-col items-center justify-center flex-1 space-y-4">
                <div className="w-12 h-12 border-4 border-[#1a2f4c] border-t-[#02c9e3] rounded-full animate-spin"></div>
                <p className="text-[#02c9e3] animate-pulse font-medium">Analyzing medical data & finding alternatives...</p>
              </div>
            ) : response ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between border-b border-[#1a2f4c] pb-4 mb-4">
                  <h3 className="text-2xl font-bold text-white">Analysis Results</h3>
                  <button
                    onClick={handleSaveMedicine}
                    disabled={isSaving || isSaved}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all ${
                      isSaved 
                        ? 'bg-[#06f76b]/20 text-[#06f76b] border border-[#06f76b]/30' 
                        : 'bg-[#1a2f4c] text-white hover:bg-[#02c9e3] hover:text-white border border-[#1a2f4c]'
                    }`}
                  >
                    <IoMdBookmarks className={isSaved ? 'text-[#06f76b]' : ''} />
                    <span className="text-sm font-semibold">{isSaved ? 'Saved' : 'Save Medicine'}</span>
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-gray-300">
                  <ReactMarkdown>{response}</ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 text-gray-500 space-y-4">
                <div className="w-24 h-24 bg-[#1a2f4c]/30 rounded-full flex items-center justify-center">
                  <MdSearch className="w-12 h-12 text-[#1a2f4c]" />
                </div>
                <p className="text-lg">Your search results will appear here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - History & Quick Actions */}
        <div className="space-y-6">
          <div className="bg-[#05111d]/80 backdrop-blur-md border border-[#1a2f4c] rounded-3xl p-6 shadow-xl">
            <div className="flex items-center space-x-2 mb-6">
              <MdOutlineHistory className="text-[#02c9e3] text-xl" />
              <h3 className="text-lg font-semibold text-white">Recent Searches</h3>
            </div>
            
            <div className="space-y-3">
              {recentSearches.length > 0 ? (
                recentSearches.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSearch(item.query)}
                    className="w-full text-left px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl transition-colors truncate text-gray-300 text-sm"
                  >
                    {item.query}
                  </button>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No recent searches</p>
              )}
            </div>
          </div>
          
          {/* We can add a "Saved Medicines" quick link card here later */}
        </div>
      </div>
    </div>
  );
}
