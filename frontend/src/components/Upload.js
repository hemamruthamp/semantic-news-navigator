// components/Upload.js
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, FileText, Plus, X, Trash2, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { uploadDocuments, clearDocuments } from '../api';

/* ── Sample documents ──────────────────────────────────── */
const SAMPLES = [
  { title: 'Quantum Computing Milestone', content: 'Researchers at MIT achieved room-temperature quantum coherence for the first time, maintaining qubit stability for 10 milliseconds. Topological qubits protected by material properties eliminate the need for extreme cooling. This breakthrough could enable practical quantum computers within a decade, transforming drug discovery, cryptography, and optimisation.' },
  { title: 'IPCC Climate Report 2024', content: 'Global temperatures have risen 1.2°C above pre-industrial levels. The IPCC warns the 1.5°C threshold will be crossed by 2030 at current emission rates. Extreme weather events — hurricanes, wildfires, floods — have intensified significantly. Immediate phase-out of coal and rapid renewable energy deployment are critical. Carbon capture remains unproven at scale.' },
  { title: 'Brain-Computer Interfaces', content: 'Neuralink implanted its N1 chip in three paralysed patients who can now control computers via thought alone. The device uses 1 024 electrodes on flexible threads thinner than a human hair. Non-invasive BCIs using dry EEG now achieve 85% accuracy. Regulators are grappling with neural data privacy and cognitive enhancement ethics.' },
  { title: 'AI Transforms Software Engineering', content: 'GitHub Copilot now has 1.5 million paid subscribers. AI coding agents — Devin, SWE-agent, Claude Code — can autonomously fix bugs, write tests, and submit pull requests. Studies show a 55% productivity gain for developers using AI tools. Senior engineers remain essential for architecture, security, and ambiguous problems.' },
  { title: 'Electric Vehicles Tipping Point', content: 'Global EV sales surpassed 20 million units in 2024, 25% of all new cars. BYD overtook Tesla by volume. New LFP and solid-state batteries offer 500-mile range and 15-minute charging. Total cost of ownership now matches gasoline vehicles in most markets. The grid is adapting to vehicle-to-grid discharge capabilities.' },
  { title: 'Mediterranean Diet Benefits', content: 'A 10-year, 50 000-participant study confirms the Mediterranean diet reduces cardiovascular disease by 30% and cognitive decline by 40%. Key elements: extra-virgin olive oil, fatty fish, legumes, whole grains. The diet promotes a diverse gut microbiome. Adopting the full pattern — not single supplements — is required for benefits.' },
  { title: 'Artemis Moon Mission Update', content: 'NASA\'s Artemis crewed orbital test confirmed systems for the 2026 lunar landing. Astronauts surveyed polar craters containing billions of tons of water ice. SpaceX Starship passed its first crewed orbital test in October 2024. China\'s Chang\'e 7 detected water ice at the south pole, intensifying international lunar ambitions.' },
  { title: 'Global Stock Market Q4 2024', content: 'S&P 500 hit all-time highs with an 8.3% quarterly gain. Tech and AI semiconductor stocks led: NVIDIA\'s data-centre revenue surged 400% YoY. The Fed paused rate hikes, boosting investor confidence. Emerging markets — India, Brazil, Mexico — showed resilience. 10-year Treasury yields fell from 5.0% to 4.2%.' },
];

/* ── Animation variants ─────────────────────────────────── */
const fadeUp  = { hidden: { opacity: 0, y: 20 }, visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.35, ease: 'easeOut' } }) };
const slideIn = { hidden: { opacity: 0, height: 0 }, visible: { opacity: 1, height: 'auto', transition: { duration: 0.3 } }, exit: { opacity: 0, height: 0, transition: { duration: 0.2 } } };

export default function Upload({ onUploaded }) {
  const [queue, setQueue]     = useState([]);
  const [title, setTitle]     = useState('');
  const [body, setBody]       = useState('');
  const [pasteOpen, setPaste] = useState(false);
  const [state, setState]     = useState('idle'); // idle | loading | success | error
  const [msg, setMsg]         = useState('');

  /* ── Dropzone ───────────────────────────────────────── */
  const onDrop = useCallback((files) => {
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = (e) => setQueue(q => [...q, { id: Date.now() + Math.random(), title: f.name.replace(/\.[^.]+$/, ''), content: e.target.result, src: 'file' }]);
      reader.readAsText(f);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'text/plain': ['.txt'], 'text/markdown': ['.md'] }, multiple: true });

  /* ── Paste ──────────────────────────────────────────── */
  const addPaste = () => {
    if (!title.trim() || !body.trim()) return;
    setQueue(q => [...q, { id: Date.now(), title: title.trim(), content: body.trim(), src: 'paste' }]);
    setTitle(''); setBody(''); setPaste(false);
  };

  /* ── Samples ────────────────────────────────────────── */
  const loadSamples = () => setQueue(SAMPLES.map((s, i) => ({ ...s, id: i + 1, src: 'sample' })));

  /* ── Upload ─────────────────────────────────────────── */
  const handleUpload = async () => {
    if (!queue.length) return;
    setState('loading');
    try {
      const res = await uploadDocuments(queue.map(d => ({ title: d.title, content: d.content })));
      setState('success');
      setMsg(res.data.message);
      onUploaded && onUploaded(res.data.count);
      setTimeout(() => setState('idle'), 4000);
    } catch (err) {
      setState('error');
      setMsg(err.response?.data?.detail || 'Upload failed — is the backend running?');
      setTimeout(() => setState('idle'), 5000);
    }
  };

  /* ── Clear DB ───────────────────────────────────────── */
  const handleClear = async () => {
    try {
      await clearDocuments();
      setQueue([]);
      setState('success'); setMsg('Database cleared.');
      setTimeout(() => setState('idle'), 3000);
    } catch { setState('error'); setMsg('Clear failed.'); setTimeout(() => setState('idle'), 3000); }
  };

  /* ── src badge colour ───────────────────────────────── */
  const srcColor = { file: 'text-neon border-neon/30 bg-neon/5', paste: 'text-spark border-spark/30 bg-spark/5', sample: 'text-ember border-ember/30 bg-ember/5' };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <p className="font-mono text-xs text-dim uppercase tracking-widest mb-1"><span className="text-neon">01</span> / Document Ingestion</p>
        <h2 className="font-display text-4xl font-bold mb-2">
          Upload <span className="text-grad-neon">Documents</span>
        </h2>
        <p className="text-soft text-sm">Drag files, paste text, or load samples — then generate embeddings for semantic search.</p>
      </motion.div>

      {/* Alert */}
      <AnimatePresence>
        {state !== 'idle' && state !== 'loading' && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`mt-6 flex items-center gap-3 px-4 py-3 rounded-xl text-sm border ${state === 'success' ? 'bg-lime/5 border-lime/20 text-lime' : 'bg-ember/5 border-ember/20 text-ember'}`}>
            {state === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}{msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dropzone */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }} className="mt-8">
        <div {...getRootProps()}
          className={`glass rounded-2xl p-12 text-center cursor-pointer border-2 border-dashed transition-all duration-300
            ${isDragActive ? 'border-neon/60 bg-neon/5 glow-neon' : 'border-rim hover:border-neon/30 hover:bg-neon/2'}`}>
          <input {...getInputProps()} />
          <motion.div animate={isDragActive ? { scale: 1.15 } : { scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-neon/10 border border-neon/20 flex items-center justify-center">
            <UploadIcon size={28} className="text-neon" />
          </motion.div>
          <p className="font-display font-semibold text-lg text-white">{isDragActive ? 'Release to add files' : 'Drag & drop .txt or .md files'}</p>
          <p className="text-dim text-sm mt-1">or <span className="text-neon underline underline-offset-2 cursor-pointer">browse</span></p>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }} className="flex flex-wrap gap-3 mt-5">
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={() => setPaste(!pasteOpen)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-semibold text-sm text-neon border border-neon/30 bg-neon/5 hover:bg-neon/10 transition-colors">
          <Plus size={15} /> Paste Text
        </motion.button>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={loadSamples}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-semibold text-sm text-soft border border-rim hover:border-soft hover:text-white transition-colors">
          <FileText size={15} /> Load 8 Samples
        </motion.button>
      </motion.div>

      {/* Paste panel */}
      <AnimatePresence>
        {pasteOpen && (
          <motion.div variants={slideIn} initial="hidden" animate="visible" exit="exit" className="overflow-hidden mt-4">
            <div className="glass rounded-2xl p-5 space-y-3">
              <p className="font-display font-semibold text-sm text-white">Add Document Manually</p>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title…"
                className="input-neon w-full bg-cave border border-rim rounded-xl px-4 py-2.5 text-sm text-white placeholder-dim font-body transition-all" />
              <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Paste content…" rows={5}
                className="input-neon w-full bg-cave border border-rim rounded-xl px-4 py-2.5 text-sm text-white placeholder-dim font-body resize-none transition-all" />
              <div className="flex gap-2">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={addPaste}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-semibold text-sm text-neon border border-neon/30 bg-neon/5 hover:bg-neon/10 transition-colors">
                  <Plus size={14} /> Add
                </motion.button>
                <button onClick={() => setPaste(false)} className="px-4 py-2.5 rounded-xl text-sm text-dim border border-rim hover:text-soft transition-colors">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Queue */}
      <AnimatePresence>
        {queue.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <p className="font-display font-semibold text-sm text-white">Queue <span className="font-mono text-dim ml-1">({queue.length})</span></p>
              <button onClick={() => setQueue([])} className="flex items-center gap-1 text-xs text-dim hover:text-ember transition-colors"><Trash2 size={12} /> Clear</button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {queue.map((doc, i) => (
                <motion.div key={doc.id} custom={i} variants={fadeUp} initial="hidden" animate="visible"
                  className="glass rounded-xl px-4 py-3 flex items-start justify-between gap-3 group">
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText size={14} className="text-spark mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display font-medium text-sm text-white truncate">{doc.title}</p>
                      <p className="text-xs text-dim truncate mt-0.5">{doc.content.substring(0, 80)}…</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-md border ${srcColor[doc.src]}`}>{doc.src}</span>
                    <motion.button whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setQueue(q => q.filter(d => d.id !== doc.id))}
                      className="opacity-0 group-hover:opacity-100 text-dim hover:text-ember transition-all"><X size={14} /></motion.button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Upload / Clear DB row */}
            <div className="flex flex-wrap gap-3 mt-5">
              <motion.button whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(0,255,224,0.25)' }} whileTap={{ scale: 0.96 }}
                onClick={handleUpload} disabled={state === 'loading'}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-display font-semibold text-sm text-neon border border-neon/35 bg-neon/8 hover:bg-neon/14 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                {state === 'loading' ? <><Loader size={15} className="animate-spin" /> Processing…</> : <><UploadIcon size={15} /> Upload {queue.length} Doc{queue.length !== 1 ? 's' : ''}</>}
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                onClick={handleClear}
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-display font-semibold text-sm text-ember border border-ember/30 bg-ember/5 hover:bg-ember/10 transition-all">
                <Trash2 size={14} /> Clear DB
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading bar */}
      <AnimatePresence>
        {state === 'loading' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 glass rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-9 h-9">
                <div className="absolute inset-0 rounded-full border-2 border-neon/15" />
                <div className="absolute inset-0 rounded-full border-2 border-t-neon animate-spin" />
              </div>
              <div>
                <p className="font-display font-semibold text-sm text-white">Generating embeddings</p>
                <p className="text-xs text-dim font-body mt-0.5">Running sentence-transformers · all-MiniLM-L6-v2</p>
              </div>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div key={i} className="flex-1 h-1 rounded-full bg-neon/20"
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.06 }} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
