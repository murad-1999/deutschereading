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

  // State for the interactive William Blake intro sample
  const [activeIntroTokenId, setActiveIntroTokenId] = useState(null);

  // States for the custom text form
  const [customTitle, setCustomTitle] = useState('');
  const [customDe, setCustomDe] = useState('');
  const [customEn, setCustomEn] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const introWordsDe = [
    { id: 'intro_w1', text: 'Tiger,' },
    { id: 'intro_w2', text: 'Tiger,' },
    { id: 'intro_w3', text: 'flammend' },
    { id: 'intro_w4', text: 'hell,' },
    { id: 'intro_w5', text: 'in' },
    { id: 'intro_w6', text: 'den' },
    { id: 'intro_w7', text: 'Wäldern' },
    { id: 'intro_w8', text: 'der' },
    { id: 'intro_w9', text: 'Nacht.' }
  ];

  const introWordsEn = [
    { id: 'intro_w1', text: 'Tyger,' },
    { id: 'intro_w2', text: 'Tyger,' },
    { id: 'intro_w3', text: 'burning' },
    { id: 'intro_w4', text: 'bright,' },
    { id: 'intro_w5', text: 'in' },
    { id: 'intro_w6', text: 'the' },
    { id: 'intro_w7', text: 'forests' },
    { id: 'intro_w8', text: 'of the' },
    { id: 'intro_w9', text: 'night.' }
  ];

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
    setActiveTokenId(prev => (prev === id ? null : id));
  };

  // Auto-translate using keyless Google Translate API (supports DE <-> EN)
  const handleAutoTranslate = async (direction) => {
    const isDeToEn = direction === 'de-to-en';
    const sourceText = isDeToEn ? customDe : customEn;

    if (!sourceText.trim()) {
      setFormError(`Please enter some ${isDeToEn ? 'German' : 'English'} text first.`);
      return;
    }
    
    setFormError(null);
    setIsSubmitting(true);
    
    try {
      const sl = isDeToEn ? 'de' : 'en';
      const tl = isDeToEn ? 'en' : 'de';
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(sourceText)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Translation service failed.");
      const data = await res.json();
      
      if (data && data[0]) {
        const translatedLines = data[0].map(segment => (segment[0] || '').trim()).join('\n');
        if (isDeToEn) {
          setCustomEn(translatedLines);
        } else {
          setCustomDe(translatedLines);
        }
      } else {
        throw new Error("Could not parse translation response.");
      }
    } catch (err) {
      setFormError(`Auto-translate error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit custom text
  const handleAddText = (e) => {
    e.preventDefault();
    if (!customTitle.trim() || !customDe.trim() || !customEn.trim()) {
      setFormError("Please fill out all fields.");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    const deLines = customDe.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const enLines = customEn.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    const sentenceCount = Math.max(deLines.length, enLines.length);
    const content = [];

    for (let sIdx = 0; sIdx < sentenceCount; sIdx++) {
      const deLine = deLines[sIdx] || '';
      const enLine = enLines[sIdx] || '';

      const deWords = deLine.split(/\s+/).filter(w => w.length > 0);
      const enWords = enLine.split(/\s+/).filter(w => w.length > 0);

      const wordCount = Math.max(deWords.length, enWords.length);
      const deTokens = [];
      const enTokens = [];

      for (let wIdx = 0; wIdx < wordCount; wIdx++) {
        // Match matching index words with unique alignment ID
        const tokenId = `custom_${sIdx + 1}_w${wIdx + 1}`;
        
        if (wIdx < deWords.length) {
          deTokens.push({ id: tokenId, text: deWords[wIdx] });
        }
        
        if (wIdx < enWords.length) {
          enTokens.push({ id: tokenId, text: enWords[wIdx] });
        }
      }

      content.push({
        sentence_id: sIdx + 1,
        de: deTokens,
        en: enTokens
      });
    }

    const payload = {
      title: customTitle,
      content: content
    };

    fetch(`${API_BASE_URL}/api/texts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (!res.ok) throw new Error("Failed to save custom text.");
        return res.json();
      })
      .then(data => {
        return fetch(`${API_BASE_URL}/api/texts`)
          .then(res => res.json())
          .then(list => {
            setTexts(list);
            setSelectedTextId(data.id);
            setIsSubmitting(false);
            setCustomTitle('');
            setCustomDe('');
            setCustomEn('');
            setShowAddForm(false);
          });
      })
      .catch(err => {
        setFormError(err.message);
        setIsSubmitting(false);
      });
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
              className="bg-slate-900 hover:bg-slate-850 text-sm text-slate-200 border border-slate-700/80 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer transition-all duration-150"
            >
              {texts.length === 0 ? (
                <option value="">Loading texts...</option>
              ) : (
                texts.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))
              )}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-start">
        {/* Onboarding Instructions with Blake Intro */}
        <div className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-indigo-900/30 to-violet-900/10 border border-indigo-500/10 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Step-by-Step Instructions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold tracking-wider uppercase">
                <Sparkles className="w-4 h-4" />
                <span>Interactive Parallel Reading</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-100">How to Use DeutscheReading</h2>
              
              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-start space-x-3">
                  <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">1</span>
                  <p>Choose a song or poem using the <strong className="text-indigo-300">Select Text</strong> dropdown at the top right.</p>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">2</span>
                  <p>Hover over any word in either column to see its translation highlighted instantly in the other language.</p>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">3</span>
                  <p>On mobile? Simply tap a word to toggle its parallel translation highlight.</p>
                </div>
                <div className="mt-4 pt-4 border-t border-indigo-500/10 text-xs text-slate-400">
                  <span className="font-semibold text-indigo-300">How alignments are generated:</span> These parallel alignments are produced using word-level alignment mapping algorithms (such as fast_align or Giza++) or advanced language models. For custom texts you submit, the system aligns words sequentially index-by-index.
                </div>
              </div>
            </div>

            {/* William Blake Poem Intro Sample */}
            <div className="lg:col-span-5 bg-slate-900/80 rounded-2xl p-4 border border-slate-800/80 shadow-md">
              <div className="text-xs font-semibold text-slate-400 mb-3 flex items-center justify-between">
                <span>SAMPLE: William Blake - The Tyger</span>
                <span className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] text-indigo-400 border border-slate-700/50">Try Hovering Below!</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm leading-relaxed font-sans">
                {/* German Column */}
                <div className="space-y-1">
                  <div className="font-bold text-[10px] uppercase text-indigo-400 tracking-wider mb-1">German</div>
                  <div className="select-none flex flex-wrap gap-x-1">
                    {introWordsDe.map((word, i) => {
                      const isHighlighted = activeIntroTokenId === word.id;
                      return (
                        <span
                          key={`intro-de-${i}`}
                          onMouseEnter={() => setActiveIntroTokenId(word.id)}
                          onMouseLeave={() => setActiveIntroTokenId(null)}
                          onClick={() => setActiveIntroTokenId(prev => (prev === word.id ? null : word.id))}
                          className={`px-1 py-0.5 rounded-lg cursor-pointer transition-all duration-200 ${
                            isHighlighted
                              ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40 shadow-sm shadow-indigo-500/10 scale-105 font-medium'
                              : 'hover:bg-slate-800/60 text-slate-200'
                          }`}
                        >
                          {word.text}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* English Column */}
                <div className="space-y-1">
                  <div className="font-bold text-[10px] uppercase text-violet-400 tracking-wider mb-1">English</div>
                  <div className="select-none flex flex-wrap gap-x-1">
                    {introWordsEn.map((word, i) => {
                      const isHighlighted = activeIntroTokenId === word.id;
                      return (
                        <span
                          key={`intro-en-${i}`}
                          onMouseEnter={() => setActiveIntroTokenId(word.id)}
                          onMouseLeave={() => setActiveIntroTokenId(null)}
                          onClick={() => setActiveIntroTokenId(prev => (prev === word.id ? null : word.id))}
                          className={`px-1 py-0.5 rounded-lg cursor-pointer transition-all duration-200 ${
                            isHighlighted
                              ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40 shadow-sm shadow-indigo-500/10 scale-105 font-medium'
                              : 'hover:bg-slate-800/60 text-slate-200'
                          }`}
                        >
                          {word.text}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature to Add Custom Text */}
        <div className="mb-8">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-xl border border-indigo-500/20 text-sm font-semibold transition-all duration-150"
          >
            <span>{showAddForm ? 'Close Custom Text Form' : 'Add Your Own Parallel Text'}</span>
          </button>

          {showAddForm && (
            <form onSubmit={handleAddText} className="mt-4 p-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl shadow-md space-y-4">
              <h3 className="text-lg font-bold text-slate-100">Add a Custom Parallel Text</h3>
              <p className="text-xs text-slate-400">
                Type or paste German text. You can write your own translation or use the auto-translate button.
              </p>

              {formError && (
                <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Title</label>
                <input
                  type="text"
                  placeholder="e.g. My Favorite Poem"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full bg-slate-950 text-sm text-slate-200 border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-400">German Text (one sentence/phrase per line)</label>
                    <button
                      type="button"
                      onClick={() => handleAutoTranslate('en-to-de')}
                      disabled={isSubmitting}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors disabled:text-slate-500"
                    >
                      ✨ Auto-Translate English Text
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Guten Tag welt&#10;Wie geht es dir"
                    value={customDe}
                    onChange={(e) => setCustomDe(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-slate-200 border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-400">English Translation (one sentence/phrase per line)</label>
                    <button
                      type="button"
                      onClick={() => handleAutoTranslate('de-to-en')}
                      disabled={isSubmitting}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors disabled:text-slate-500"
                    >
                      ✨ Auto-Translate German Text
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Good day world&#10;How are you"
                    value={customEn}
                    onChange={(e) => setCustomEn(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-slate-200 border border-slate-800 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full md:w-auto px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-all duration-150"
              >
                {isSubmitting ? 'Saving Text...' : 'Save & Select Text'}
              </button>
            </form>
          )}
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
              <span className="bg-gradient-to-r from-indigo-500 to-violet-500 w-2.5 h-8 rounded-full" />
              <span>{currentText.title}</span>
            </h1>

            {/* Desktop Header Row */}
            <div className="hidden md:grid grid-cols-2 gap-6 px-6 mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <div>German (Deutsch) — Original Text</div>
              <div>English (Translation) — Parallel Translation</div>
            </div>

            {/* Row-by-Row Synced Reader View */}
            <div className="space-y-3">
              {currentText.content.map((sentence) => (
                <div
                  key={`sentence-row-${sentence.sentence_id}`}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 p-4 rounded-2xl border border-slate-900/60 hover:border-slate-800/80 bg-slate-900/10 hover:bg-slate-900/30 transition-all duration-300 group/row"
                >
                  {/* German Column */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400/60 md:hidden mb-1">German</div>
                    <div className="text-lg leading-relaxed select-none flex flex-wrap gap-x-1.5 gap-y-1">
                      {sentence.de.map((word) => {
                        const isHighlighted = activeTokenId === word.id;
                        return (
                          <span
                            key={`de-w-${word.id}`}
                            onMouseEnter={() => handleWordEnter(word.id)}
                            onMouseLeave={handleWordLeave}
                            onClick={() => handleWordClick(word.id)}
                            className={`px-1 py-0.5 rounded-lg cursor-pointer transition-all duration-200 ${
                              isHighlighted
                                ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40 shadow-sm shadow-indigo-500/10 scale-105 font-medium'
                                : 'hover:bg-slate-800/60 text-slate-300'
                            }`}
                          >
                            {word.text}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* English Column */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-violet-400/60 md:hidden mb-1">English</div>
                    <div className="text-lg leading-relaxed select-none flex flex-wrap gap-x-1.5 gap-y-1">
                      {sentence.en.map((word) => {
                        const isHighlighted = activeTokenId === word.id;
                        return (
                          <span
                            key={`en-w-${word.id}`}
                            onMouseEnter={() => handleWordEnter(word.id)}
                            onMouseLeave={handleWordLeave}
                            onClick={() => handleWordClick(word.id)}
                            className={`px-1 py-0.5 rounded-lg cursor-pointer transition-all duration-200 ${
                              isHighlighted
                                ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40 shadow-sm shadow-indigo-500/10 scale-105 font-medium'
                                : 'hover:bg-slate-800/60 text-slate-300'
                            }`}
                          >
                            {word.text}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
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
