'use client';

import React, { useState, useEffect } from 'react';
import { IoMdBookmarks } from 'react-icons/io';
import { MdDeleteOutline } from 'react-icons/md';
import ReactMarkdown from 'react-markdown';

export default function SavedMedicinesPage() {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSaved();
  }, []);

  const fetchSaved = async () => {
    try {
      const res = await fetch('/api/saved');
      if (res.ok) {
        const data = await res.json();
        setSaved(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch saved medicines', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch('/api/saved', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setSaved(saved.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete saved medicine', error);
    }
  };

  return (
    <div className="flex flex-col space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col mb-4">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#06f76b] mb-2">
          Saved Medicines
        </h1>
        <p className="text-gray-400 text-lg">
          Your personal collection of important medical profiles.
        </p>
      </div>

      <div className="bg-[#05111d]/80 backdrop-blur-md border border-[#1a2f4c] rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-8 border-b border-[#1a2f4c] pb-4">
          <div className="flex items-center space-x-3">
            <IoMdBookmarks className="text-[#06f76b] text-2xl" />
            <h2 className="text-xl font-bold text-white">Saved Items</h2>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-[#1a2f4c] border-t-[#06f76b] rounded-full animate-spin"></div>
          </div>
        ) : saved.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {saved.map((item) => (
              <div key={item.id} className="bg-[#020a10]/50 border border-[#1a2f4c] rounded-2xl p-6 group relative">
                <div className="flex justify-between items-start mb-4 border-b border-[#1a2f4c] pb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-[#06f76b] capitalize">{item.medicineName}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Saved on {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    title="Remove from saved"
                  >
                    <MdDeleteOutline className="text-2xl" />
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-gray-300">
                  <ReactMarkdown>{item.details || '*No details available.*'}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <IoMdBookmarks className="text-[#1a2f4c] text-6xl mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-300 mb-2">No medicines saved yet.</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              When you find a useful medicine profile on the dashboard, click the "Save Medicine" button to bookmark it here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
