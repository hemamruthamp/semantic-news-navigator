// components/Search.js
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, Sparkles, BarChart2, AlertCircle, Loader } from 'lucide-react';
import { searchDocuments } from '../api';
import Results from './Results';

const EXAMPLES = [
  'climate change and renewable energy',
  'artificial intelligence and machine learning',
  'space exploration moon missions',
  'diet health nutrition benefits',
  'electric vehicles battery technology',
  'brain computer interfaces neuroscience',
];

export default function Search({ onSelectDoc }) {
  const [query, setQuery]     = useState('');
  const [k, setK]             = useState(5);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [searched, setSearched] = useState(false);
  const [focused, setFocused]   = useState(false);

  const doSearch = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await searchDocuments(q.trim(), k);
      setResults(res.data.results);
    } catch (err) {
      setError(err.response?.data?.detail || 'Search failed. Upload documents first.');
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') doSearch(); };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <p className="font-mono text-xs text-dim uppercase tracking-widest mb-1"><span className="text-neon">02</span> / Semantic Search</p>
        <h2 className="font-display text-4xl font-bold mb-2">
          Search by <span className="text-grad-neon">Meaning</span>
        </h2>
        <p className="text-soft text-sm">Results are ranked by cosine similarity — each score is unique and different.</p>
      </motion.div>

      {/* Search bar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-8">
        <motion.div
          animate={focused ? { scale: 1.01 } : { scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className={`flex items-center gap-2 glass rounded-2xl px-4 py-3 transition-all duration-300 ${focused ? 'glow-neon border border-neon/25' : 'border border-transparent'}`}>
          <SearchIcon size={18} className={`flex-shrink-0 transition-colors ${focused ? 'text-neon' : 'text-dim'}`} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="e.g.  recent advances in quantum computing…"
            className="flex-1 bg-transparent text-white placeholder-dim text-sm font-body outline-none"
          />
          {/* K selector */}
          <select value={k} onChange={e => setK(Number(e.target.value))}
            className="bg-shell border border-rim text-soft text-xs rounded-lg px-2 py-1.5 font-mono outline-none cursor-pointer hover:border-soft transition-colors">
            {[3, 5, 7, 10].map(n => <option key={n} value={n}>Top {n}</option>)}
          </select>
          {/* Search button */}
          <motion.button
            whileHover={{ scale: 1.06, boxShadow: '0 0 18px rgba(0,255,224,0.3)' }}
            whileTap={{ scale: 0.94 }}
            onClick={() => doSearch()}
            disabled={loading || !query.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-display font-semibold text-sm text-neon border border-neon/30 bg-neon/8 hover:bg-neon/15 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            {loading ? <Loader size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Search
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Example chips */}
      {!searched && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6">
          <p className="text-xs font-mono text-dim uppercase tracking-widest mb-3">Try these queries</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex, i) => (
              <motion.button key={ex}
                initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.22 + i * 0.04 }}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => { setQuery(ex); doSearch(ex); }}
                className="text-xs font-body px-3 py-1.5 rounded-lg border border-rim hover:border-neon/30 text-dim hover:text-white bg-cave hover:bg-neon/5 transition-all">
                {ex}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-6 flex items-center gap-3 px-4 py-3 rounded-xl text-sm bg-ember/5 border border-ember/20 text-ember">
            <AlertCircle size={15} />{error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading skeletons */}
      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 space-y-3">
            {Array.from({ length: k > 3 ? 3 : k }).map((_, i) => (
              <div key={i} className="glass rounded-2xl p-5">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg skeleton" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 skeleton rounded w-2/5" />
                    <div className="h-2.5 skeleton rounded w-full" />
                    <div className="h-2 skeleton rounded w-3/4" />
                    <div className="h-1.5 skeleton rounded-full w-full mt-3" />
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      {!loading && results && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8">
          {results.length > 0 && (
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart2 size={14} className="text-neon" />
                <span className="font-display font-semibold text-sm text-white">{results.length} result{results.length !== 1 ? 's' : ''}</span>
              </div>
              <span className="text-xs font-mono text-dim">sorted by cosine similarity ↓</span>
            </div>
          )}
          <Results results={results} onSelect={onSelectDoc} />
        </motion.div>
      )}
    </div>
  );
}
