// components/Modal.js
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Hash } from 'lucide-react';

function scoreColor(score) {
  if (score >= 0.75) return { bar: 'from-lime to-neon',   text: 'text-lime',  badge: 'bg-lime/10 border-lime/25 text-lime'   };
  if (score >= 0.50) return { bar: 'from-neon to-spark',  text: 'text-neon',  badge: 'bg-neon/10 border-neon/25 text-neon'   };
  if (score >= 0.30) return { bar: 'from-spark to-ember', text: 'text-spark', badge: 'bg-spark/10 border-spark/25 text-spark' };
  return                     { bar: 'from-dim to-faint',  text: 'text-dim',   badge: 'bg-rim border-faint text-dim'           };
}

export default function Modal({ doc, onClose }) {
  if (!doc) return null;

  const hasSimilarity = typeof doc.similarity === 'number';
  const pct    = hasSimilarity ? Math.max(0, Math.min(100, Math.round(doc.similarity * 100))) : null;
  const colors = hasSimilarity ? scoreColor(doc.similarity) : null;

  return (
    <AnimatePresence>
      {doc && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="pointer-events-auto glass rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col glow-neon"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-rim/50">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-neon/10 border border-neon/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-neon" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base text-white leading-tight">
                      {doc.title}
                    </h3>
                    {hasSimilarity && (
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-xs font-mono px-2 py-0.5 rounded-md border ${colors.badge}`}>
                          {doc.similarity.toFixed(4)} similarity
                        </span>
                        <span className="text-xs font-mono text-dim">Rank #{doc.rank}</span>
                      </div>
                    )}
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="flex-shrink-0 w-8 h-8 rounded-lg bg-shell border border-rim flex items-center justify-center text-dim hover:text-white hover:border-soft transition-colors"
                >
                  <X size={15} />
                </motion.button>
              </div>

              {/* Similarity bar */}
              {hasSimilarity && (
                <div className="px-6 py-3 border-b border-rim/50">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-dim w-24">Similarity</span>
                    <div className="flex-1 h-2 bg-rim rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
                        className={`h-full rounded-full bg-gradient-to-r ${colors.bar}`}
                      />
                    </div>
                    <span className={`text-xs font-mono w-10 text-right ${colors.text}`}>{pct}%</span>
                  </div>
                </div>
              )}

              {/* ID */}
              <div className="px-6 py-2 border-b border-rim/30">
                <div className="flex items-center gap-2 text-xs font-mono text-dim/60">
                  <Hash size={11} />
                  <span className="truncate">{doc.id}</span>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <p className="font-body text-sm text-soft leading-relaxed whitespace-pre-wrap">
                  {doc.content}
                </p>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-rim/50 flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl font-display font-semibold text-sm text-dim border border-rim hover:text-white hover:border-soft transition-colors"
                >
                  Close
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
