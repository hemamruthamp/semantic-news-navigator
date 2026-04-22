// components/Results.js
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, ChevronRight } from 'lucide-react';

/* ── Colour ramp for similarity score ───────────────────── */
function scoreColor(score) {
  if (score >= 0.75) return { bar: 'from-lime to-neon',    text: 'text-lime',  badge: 'bg-lime/10 border-lime/25 text-lime'  };
  if (score >= 0.50) return { bar: 'from-neon to-spark',   text: 'text-neon',  badge: 'bg-neon/10 border-neon/25 text-neon'  };
  if (score >= 0.30) return { bar: 'from-spark to-ember',  text: 'text-spark', badge: 'bg-spark/10 border-spark/25 text-spark' };
  return                     { bar: 'from-dim to-faint',   text: 'text-dim',   badge: 'bg-rim border-faint text-dim'          };
}

/* ── Single result card ─────────────────────────────────── */
function ResultCard({ result, index, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const pct    = Math.max(0, Math.min(100, Math.round(result.similarity * 100)));
  const colors = scoreColor(result.similarity);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35, ease: 'easeOut' }}
      whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(0,255,224,0.08)' }}
      className="glass rounded-2xl p-5 border border-transparent hover:border-neon/15 transition-all duration-300 cursor-pointer group"
      onClick={() => onSelect(result)}
    >
      <div className="flex items-start gap-4">
        {/* Rank badge */}
        <div className="w-9 h-9 rounded-xl bg-shell border border-rim flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="font-mono text-xs font-bold text-soft">{result.rank}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-semibold text-sm text-white group-hover:text-neon transition-colors truncate leading-tight">
              {result.title}
            </h3>
            <span className={`flex-shrink-0 text-xs font-mono px-2 py-0.5 rounded-md border ${colors.badge}`}>
              {result.similarity.toFixed(4)}
            </span>
          </div>

          {/* Similarity bar */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-rim rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.7, delay: index * 0.07 + 0.1, ease: 'easeOut' }}
                className={`h-full rounded-full bg-gradient-to-r ${colors.bar}`}
              />
            </div>
            <span className={`font-mono text-xs w-8 text-right ${colors.text}`}>{pct}%</span>
          </div>

          {/* Preview */}
          <AnimatePresence initial={false}>
            <motion.p
              key={expanded ? 'full' : 'preview'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-dim leading-relaxed mt-2.5 font-body"
            >
              {expanded ? result.content : result.content.substring(0, 100) + (result.content.length > 100 ? '…' : '')}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Arrow */}
        <motion.div animate={{ x: 0 }} whileHover={{ x: 3 }} className="flex-shrink-0 mt-1">
          <ChevronRight size={14} className="text-dim group-hover:text-neon transition-colors" />
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ── Empty state ─────────────────────────────────────────── */
function EmptyState() {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
      <FileText size={40} className="text-rim mx-auto mb-4" />
      <p className="font-display font-semibold text-soft">No results found</p>
      <p className="text-xs text-dim mt-1 font-body">Upload documents first, or try a different query.</p>
    </motion.div>
  );
}

/* ── Results list ─────────────────────────────────────────── */
export default function Results({ results, onSelect }) {
  if (!results || results.length === 0) return <EmptyState />;
  return (
    <div className="space-y-3">
      {results.map((r, i) => (
        <ResultCard key={r.id} result={r} index={i} onSelect={onSelect} />
      ))}
    </div>
  );
}
