import React, { useState, useEffect } from 'react';
import { BookOpen, GraduationCap, Languages, Sparkles, RefreshCw, Smartphone, Monitor } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [texts, setTexts] = useState([]);
  const [selectedTextId, setSelectedTextId] = useState(null);
  const [currentText, setCurrentText] = useState(null);
  const [activeTokenId, setActiveTokenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch list of available texts
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/texts`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to load texts list.");
        return res.json();
      })
      .then(data => {
        setTexts(data);
        if (data.length > 0) {
          setSelectedTextId(data[0].id);
        } else {
          setLoading(false);
        }
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Fetch detailed text when selectedTextId changes
  useEffect(() => {
    if (!selectedTextId) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/api/texts/${selectedTextId}`)
      .then(res => {
        if (!res.ok) throw new Error("Failed to load text details.");
        return res.json();
      })
      .then(data => {
        setCurrentText(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [selectedTextId]);

  // Handle pointer interactions
  const handleWordEnter = (id) => {
    setActiveTokenId(id);
  };

  const handleWordLeave = () => {
    setActiveTokenId(null);
  };

  const handleWordClick = (id) => {
    // Toggle highlight for mobile/tap interactions
    setActiveTokenId(prev => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/25">
              <Languages className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                DeutscheReading
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-xs font-semibold text-indigo-300 bg-indigo-500/10 rounded-full border border-indigo-500/20">
                Parallel Reader MVP
              </span>
            </div>
          </div>

          {/* Quick Selection Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium hidden md:inline-block">Select Text:</span>
            <select
              value={selectedTextId || ''}
              onChange={(e) => setSelectedTextId(Number(e.target.value))}
              className="bg-slate-800/90 text-sm text-slate-200 border border-slate-700/80 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
            >
              {texts.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-start">
        {/* Banner Card / Onboarding */}
        <div className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-indigo-900/30 to-violet-900/10 border border-indigo-500/10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-indigo-400 text-sm font-semibold tracking-wider uppercase mb-1">
                <Sparkles className="w-4 h-4" />
                <span>Interactive Learning</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-100 mb-2">How it works</h2>
              <p className="text-slate-400 text-sm max-w-xl">
                Hover your mouse over any German word or English word to see its translation highlighted instantly. Tap words if you are on a mobile device.
              </p>
            </div>
            <div className="flex items-center space-x-4 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-1.5">
                <Monitor className="w-4 h-4 text-indigo-400" />
                <span>Hover for Desktop</span>
              </div>
              <div className="h-4 w-px bg-slate-800" />
              <div className="flex items-center space-x-1.5">
                <Smartphone className="w-4 h-4 text-indigo-400" />
                <span>Tap for Mobile</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reader State Layout */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
            <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-slate-400 text-sm">Fetching and rendering parallel lyrics...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-6 rounded-2xl max-w-md mx-auto text-center">
            <p className="font-semibold mb-2">Something went wrong</p>
            <p className="text-sm text-red-400 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
            >
              Retry Connection
            </button>
          </div>
        ) : currentText ? (
          <div className="flex-1 flex flex-col">
            <h1 className="text-3xl font-extrabold text-slate-100 mb-6 flex items-center space-x-3">
              <span className="bg-gradient-to-r from-yellow-500 via-red-500 to-black w-2.5 h-8 rounded-full" />
              <span>{currentText.title}</span>
            </h1>

            {/* Side-by-Side / Synced Stacked View */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* German Column */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-md flex flex-col">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                  <span className="font-bold tracking-wide text-xs uppercase text-indigo-400">German (Deutsch)</span>
                  <span className="text-xs text-slate-500">Left Column</span>
                </div>
                <div className="space-y-6 text-lg leading-relaxed select-none">
                  {currentText.content.map((sentence) => (
                    <div key={`de-s-${sentence.sentence_id}`} className="py-1">
                      {sentence.de.map((word) => {
                        const isHighlighted = activeTokenId === word.id;
                        return (
                          <span
                            key={`de-w-${word.id}`}
                            onMouseEnter={() => handleWordEnter(word.id)}
                            onMouseLeave={handleWordLeave}
                            onClick={() => handleWordClick(word.id)}
                            className={`inline-block mr-1.5 px-1 py-0.5 rounded cursor-pointer transition-all duration-150 ${
                              isHighlighted
                                ? 'bg-yellow-400 text-slate-950 font-semibold shadow-md shadow-yellow-400/25 scale-105'
                                : 'hover:bg-slate-800 text-slate-200'
                            }`}
                          >
                            {word.text}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* English Column */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-md flex flex-col">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                  <span className="font-bold tracking-wide text-xs uppercase text-violet-400">English (Translation)</span>
                  <span className="text-xs text-slate-500">Right Column</span>
                </div>
                <div className="space-y-6 text-lg leading-relaxed select-none">
                  {currentText.content.map((sentence) => (
                    <div key={`en-s-${sentence.sentence_id}`} className="py-1">
                      {sentence.en.map((word) => {
                        const isHighlighted = activeTokenId === word.id;
                        return (
                          <span
                            key={`en-w-${word.id}`}
                            onMouseEnter={() => handleWordEnter(word.id)}
                            onMouseLeave={handleWordLeave}
                            onClick={() => handleWordClick(word.id)}
                            className={`inline-block mr-1.5 px-1 py-0.5 rounded cursor-pointer transition-all duration-150 ${
                              isHighlighted
                                ? 'bg-yellow-400 text-slate-950 font-semibold shadow-md shadow-yellow-400/25 scale-105'
                                : 'hover:bg-slate-800 text-slate-200'
                            }`}
                          >
                            {word.text}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-400 py-10">No texts found. Please run the seeding script.</div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/80 bg-slate-950 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 space-y-2">
          <p>© 2026 DeutscheReading. Built for premium German parallel reading.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
