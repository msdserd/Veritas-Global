const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const exportModalCode = `
          {/* Export Modal */}
          <AnimatePresence>
            {showExportOptions && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl"
                onClick={() => setShowExportOptions(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 30 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 30 }}
                  className="w-full max-w-sm flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.9)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                    <div className="flex items-center gap-3">
                      <Download className="w-5 h-5 text-emerald-500" />
                      <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Export Options</h2>
                    </div>
                    <button onClick={() => setShowExportOptions(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black tracking-widest text-slate-400 uppercase mb-3">Include Fields:</h3>
                      <label className="flex items-center gap-3 group cursor-pointer text-slate-300 hover:text-white">
                        <input type="checkbox" checked={exportFields.verdict} onChange={e => setExportFields(p => ({...p, verdict: e.target.checked}))} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0" />
                        <span className="text-sm font-bold">Overall Verdict & Risk</span>
                      </label>
                      <label className="flex items-center gap-3 group cursor-pointer text-slate-300 hover:text-white">
                        <input type="checkbox" checked={exportFields.metrics} onChange={e => setExportFields(p => ({...p, metrics: e.target.checked}))} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0" />
                        <span className="text-sm font-bold">Metrics & Scores</span>
                      </label>
                      <label className="flex items-center gap-3 group cursor-pointer text-slate-300 hover:text-white">
                        <input type="checkbox" checked={exportFields.issues} onChange={e => setExportFields(p => ({...p, issues: e.target.checked}))} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0" />
                        <span className="text-sm font-bold">Detected Issues</span>
                      </label>
                      <label className="flex items-center gap-3 group cursor-pointer text-blue-400 hover:text-blue-300 mt-4 border-t border-slate-800 pt-4">
                        <input type="checkbox" checked={exportFields.history} onChange={e => setExportFields(p => ({...p, history: e.target.checked}))} className="w-4 h-4 rounded border-blue-500/50 bg-blue-500/10 text-blue-500 focus:ring-blue-500/50" />
                        <span className="text-sm font-black tracking-wide uppercase">Export Entire History</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800">
                      <button onClick={() => exportToFile('json')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors border border-slate-700 hover:border-slate-500">
                        <FileJson className="w-6 h-6 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">JSON</span>
                      </button>
                      <button onClick={() => exportToFile('csv')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors border border-slate-700 hover:border-slate-500">
                        <FileText className="w-6 h-6 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">CSV</span>
                      </button>
                      <button onClick={() => exportToFile('pdf')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors border border-slate-700 hover:border-slate-500">
                        <FileText className="w-6 h-6 mb-2 text-rose-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">PDF</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
`;

code = code.replace('{/* Settings Modal */}', exportModalCode + '\n          {/* Settings Modal */}');
fs.writeFileSync('src/App.tsx', code);
