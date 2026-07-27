'use client';

import React, { useState, useEffect } from 'react';
import { MdOutlineHistory, MdDeleteOutline, MdDeleteForever } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';

export default function SearchHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch history', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch('/api/history', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setHistory(history.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete history item', error);
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm('Are you sure you want to delete ALL search history? This cannot be undone.')) return;
    try {
      const res = await fetch('/api/history', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deleteAll: true }),
      });
      if (res.ok) {
        setHistory([]);
      }
    } catch (error) {
      console.error('Failed to delete all history', error);
    }
  };

  return (
    <div className="flex flex-col space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#02c9e3] mb-2">
              Search History
            </h1>
            <p className="text-gray-400 text-lg">
              Review your past medicine queries and insights.
            </p>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="flex items-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 px-4 py-2 rounded-xl transition-all"
            >
              <MdDeleteForever className="text-xl" />
              <span className="font-semibold">Clear All</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-[#05111d]/80 backdrop-blur-md border border-[#1a2f4c] rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-8 border-b border-[#1a2f4c] pb-4">
          <div className="flex items-center space-x-3">
            <MdOutlineHistory className="text-[#02c9e3] text-2xl" />
            <h2 className="text-xl font-bold text-white">Your Recent Activity</h2>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-[#1a2f4c] border-t-[#02c9e3] rounded-full animate-spin"></div>
          </div>
        ) : history.length > 0 ? (
          <div className="space-y-6">
            {history.map((item) => (
              <div key={item.id} className="bg-[#020a10]/50 border border-[#1a2f4c] rounded-2xl p-6 group">
                <div className="flex justify-between items-start mb-4 border-b border-[#1a2f4c] pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">{item.query}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    title="Delete record"
                  >
                    <MdDeleteOutline className="text-2xl" />
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-gray-300">
                  <ReactMarkdown>{item.resultData || '*No detailed response available.*'}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <MdOutlineHistory className="text-[#1a2f4c] text-6xl mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-300 mb-2">No history found.</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              Your searches on the dashboard are now automatically saved to your profile. You can view them right from here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
