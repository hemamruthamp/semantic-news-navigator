// components/Plot.js
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Plot from 'react-plotly.js';
import { Network, RefreshCw, ZoomIn, Move, AlertCircle } from 'lucide-react';
import { getVisualization } from '../api';

export default function PCAPlot({ onSelectDoc }) {
  const [points, setPoints]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [ready, setReady]     = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getVisualization();
      setPoints(res.data.points);
      setReady(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Visualisation unavailable. Upload at least 2 documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  /* ── Plotly trace ──────────────────────────────────── */
  const trace = {
    x: points.map(p => p.x),
    y: points.map(p => p.y),
    mode: 'markers+text',
    type: 'scatter',
    text: points.map(p => p.title),
    textposition: 'top center',
    textfont: { family: 'Mulish, sans-serif', size: 11, color: 'rgba(156,163,175,0.85)' },
    marker: {
      size: 13,
      color: points.map((_, i) => i),
      colorscale: [
        [0,   '#00ffe0'],
        [0.2, '#7b61ff'],
        [0.4, '#a3e635'],
        [0.6, '#ff6b35'],
        [0.8, '#fbbf24'],
        [1,   '#60a5fa'],
      ],
      opacity: 0.88,
      line: { color: 'rgba(255,255,255,0.12)', width: 1.5 },
    },
    customdata: points.map(p => ({ content: p.content, id: p.id })),
    hovertemplate:
      '<b style="font-family:Outfit,sans-serif;font-size:13px">%{text}</b><br><br>' +
      '<span style="font-size:11px;color:#9ca3af">%{customdata.content}</span>' +
      '<extra></extra>',
  };

  const layout = {
    paper_bgcolor: 'transparent',
    plot_bgcolor:  'rgba(14,17,23,0.6)',
    font: { family: 'Mulish, sans-serif', color: '#6b7280' },
    margin: { t: 20, r: 20, b: 40, l: 44 },
    xaxis: {
      showgrid:      true,
      gridcolor:     'rgba(31,41,55,0.7)',
      gridwidth:     1,
      zeroline:      false,
      tickfont:      { size: 10, color: 'rgba(107,114,128,0.5)', family: 'Fira Code' },
      title:         { text: 'PC 1', font: { size: 11, color: 'rgba(107,114,128,0.4)' } },
    },
    yaxis: {
      showgrid:      true,
      gridcolor:     'rgba(31,41,55,0.7)',
      gridwidth:     1,
      zeroline:      false,
      tickfont:      { size: 10, color: 'rgba(107,114,128,0.5)', family: 'Fira Code' },
      title:         { text: 'PC 2', font: { size: 11, color: 'rgba(107,114,128,0.4)' } },
    },
    hoverlabel: {
      bgcolor:     '#161d27',
      bordercolor: 'rgba(0,255,224,0.3)',
      font:        { family: 'Mulish, sans-serif', size: 12, color: '#e5e7eb' },
      align:       'left',
    },
    showlegend: false,
    hovermode:  'closest',
  };

  const config = {
    displayModeBar: true,
    modeBarButtonsToRemove: ['toImage', 'sendDataToCloud', 'editInChartStudio'],
    displaylogo: false,
    responsive:  true,
    scrollZoom:  true,
  };

  /* ── Click handler: open modal ─────────────────────── */
  const handleClick = (data) => {
    if (!onSelectDoc || !data.points.length) return;
    const pt = data.points[0];
    const p  = points[pt.pointIndex];
    if (p) onSelectDoc({ id: p.id, title: p.title, content: p.content });
  };

  return (
    <div className="flex flex-col h-full max-h-screen px-4 py-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="flex-shrink-0 mb-6">
        <p className="font-mono text-xs text-dim uppercase tracking-widest mb-1">
          <span className="text-neon">03</span> / Semantic Space
        </p>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl font-bold mb-2">
              Document <span className="text-grad-neon">Clusters</span>
            </h2>
            <p className="text-soft text-sm">PCA projection — semantically similar documents cluster together.</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={fetchData} disabled={loading}
            className="mt-1 flex items-center gap-2 px-4 py-2.5 rounded-xl font-display font-semibold text-sm text-neon border border-neon/30 bg-neon/5 hover:bg-neon/12 disabled:opacity-40 transition-all flex-shrink-0"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </motion.button>
        </div>

        {ready && points.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="flex items-center gap-5 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-neon animate-pulse2" />
              <span className="text-xs font-mono text-dim">{points.length} documents</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ZoomIn size={11} className="text-dim" />
              <span className="text-xs font-mono text-dim">scroll to zoom</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Move size={11} className="text-dim" />
              <span className="text-xs font-mono text-dim">drag to pan</span>
            </div>
            <span className="text-xs font-mono text-dim">click point to open</span>
          </motion.div>
        )}
      </motion.div>

      {/* Plot area */}
      <div className="flex-1 min-h-0">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="relative w-16 h-16 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-full border-2 border-neon/10" />
                  <div className="absolute inset-0 rounded-full border-2 border-t-neon animate-spin" />
                  <div className="absolute inset-2 rounded-full border border-spark/20" style={{ animation: 'spin 6s linear infinite reverse' }} />
                  <Network size={18} className="absolute inset-0 m-auto text-neon" />
                </div>
                <p className="font-display font-semibold text-white">Computing PCA projection</p>
                <p className="text-xs text-dim mt-1">Reducing 384-D embeddings → 2D</p>
              </div>
            </motion.div>
          )}

          {!loading && error && (
            <motion.div key="error" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="h-full flex items-center justify-center">
              <div className="text-center max-w-sm">
                <div className="w-16 h-16 rounded-2xl bg-ember/10 border border-ember/20 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={28} className="text-ember" />
                </div>
                <p className="font-display font-semibold text-white mb-2">Visualisation unavailable</p>
                <p className="text-sm text-dim">{error}</p>
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={fetchData}
                  className="mt-5 flex items-center gap-2 px-5 py-2.5 rounded-xl font-display font-semibold text-sm text-neon border border-neon/30 bg-neon/5 mx-auto transition-all">
                  <RefreshCw size={14} /> Try again
                </motion.button>
              </div>
            </motion.div>
          )}

          {!loading && !error && points.length > 0 && (
            <motion.div key="plot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
              className="h-full glass rounded-2xl overflow-hidden border border-rim/50" style={{ minHeight: 420 }}>
              <Plot
                data={[trace]}
                layout={layout}
                config={config}
                style={{ width: '100%', height: '100%' }}
                useResizeHandler
                onClick={handleClick}
              />
            </motion.div>
          )}

          {!loading && !error && points.length === 0 && ready && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="h-full flex items-center justify-center">
              <div className="text-center max-w-sm">
                <div className="w-16 h-16 rounded-2xl bg-spark/10 border border-spark/20 flex items-center justify-center mx-auto mb-4 animate-float">
                  <Network size={28} className="text-spark" />
                </div>
                <p className="font-display font-semibold text-white mb-2">Nothing to visualise yet</p>
                <p className="text-sm text-dim">Upload at least 2 documents to see the semantic cluster map.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
