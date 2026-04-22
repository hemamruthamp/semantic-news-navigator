// App.js — Main application shell
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Upload as UploadIcon, Search as SearchIcon, Network, ChevronRight, Circle } from 'lucide-react';
import './styles.css';

import Upload   from './components/Upload';
import Search   from './components/Search';
import PCAPlot  from './components/Plot';
import Modal    from './components/Modal';

const NAV = [
  { id: 'upload',    label: 'Upload',    icon: UploadIcon, desc: 'Ingest documents'  },
  { id: 'search',    label: 'Search',    icon: SearchIcon, desc: 'Semantic query'     },
  { id: 'visualize', label: 'Visualize', icon: Network,    desc: 'PCA cluster map'   },
];

export default function App() {
  const [page, setPage]       = useState('upload');
  const [modal, setModal]     = useState(null);
  const [docCount, setDocCount] = useState(0);

  return (
    <div className="flex h-screen overflow-hidden bg-ink">
      {/* ── Ambient blobs ─────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-neon/4 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-[400px] h-[400px] bg-spark/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-[360px] h-[360px] bg-ember/3 rounded-full blur-3xl" />
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-grid opacity-30" />
      </div>

      {/* ── Sidebar ───────────────────────────────────── */}
      <aside className="relative z-20 w-60 flex-shrink-0 flex flex-col glass border-r border-white/5">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/5">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="flex items-center gap-3">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 bg-gradient-to-br from-neon/25 to-spark/25 rounded-xl" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Layers size={17} className="text-neon" />
              </div>
              <div className="absolute inset-0 rounded-xl border border-neon/25" />
            </div>
            <div>
              <h1 className="font-display font-bold text-[15px] text-white tracking-tight leading-none">Topological</h1>
              <p className="font-body text-xs text-dim mt-0.5">Semantic Navigator</p>
            </div>
          </motion.div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map((item, i) => {
            const Icon   = item.icon;
            const active = page === item.id;
            return (
              <motion.div key={item.id}
                initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07, duration: 0.3 }}>
                <motion.button
                  whileHover={{ x: active ? 0 : 3 }}
                  onClick={() => setPage(item.id)}
                  className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-display font-medium text-sm transition-all duration-200
                    ${active
                      ? 'text-neon bg-neon/8 border border-neon/18'
                      : 'text-dim hover:text-soft hover:bg-white/4 border border-transparent'}`}
                >
                  <Icon size={15} className={active ? 'text-neon' : 'text-dim'} />
                  <div className="flex-1 min-w-0">
                    <div className="leading-none">{item.label}</div>
                    <div className="text-[10px] opacity-55 mt-0.5 font-body font-normal">{item.desc}</div>
                  </div>
                  {active && <ChevronRight size={12} className="text-neon/50" />}
                </motion.button>
              </motion.div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <Circle size={7} className="text-lime fill-lime animate-pulse2" />
            <span className="text-xs font-mono text-dim">API Online</span>
          </div>
          {docCount > 0 && (
            <div className="flex items-center gap-2">
              <Circle size={7} className="text-spark fill-spark" />
              <span className="text-xs font-mono text-dim">{docCount} doc{docCount !== 1 ? 's' : ''} uploaded</span>
            </div>
          )}
          <p className="text-[10px] text-dim/40 mt-2 font-body">sentence-transformers · all-MiniLM-L6-v2</p>
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────── */}
      <main className="flex-1 overflow-auto relative z-10">
        <AnimatePresence mode="wait">
          <motion.div key={page}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="min-h-full"
          >
            {page === 'upload'    && <Upload    onUploaded={setDocCount} />}
            {page === 'search'    && <Search    onSelectDoc={setModal}   />}
            {page === 'visualize' && <PCAPlot   onSelectDoc={setModal}   />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Modal ─────────────────────────────────────── */}
      <Modal doc={modal} onClose={() => setModal(null)} />
    </div>
  );
}
