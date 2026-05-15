const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const historyStateCode = `
  const [editingHistoryMeta, setEditingHistoryMeta] = useState(null);
  
  const saveHistoryMeta = (id, tags, notes) => {
    setHistory(prev => prev.map(h => h.id === id ? { ...h, tags, notes } : h));
    setEditingHistoryMeta(null);
  };
`;

code = code.replace('const [showExportOptions, setShowExportOptions] = useState(false);', historyStateCode + '\n  const [showExportOptions, setShowExportOptions] = useState(false);');

const editMetaModalCode = `
          {/* Edit History Meta Modal */}
          <AnimatePresence>
            {editingHistoryMeta && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl"
                onClick={() => setEditingHistoryMeta(null)}
              >
                <div
                  className="w-full max-w-sm flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.9)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                    <div className="flex items-center gap-3">
                      <Tag className="w-5 h-5 text-purple-500" />
                      <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Edit Meta</h2>
                    </div>
                    <button onClick={() => setEditingHistoryMeta(null)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form className="p-6 space-y-6" onSubmit={e => {
                    e.preventDefault();
                    saveHistoryMeta(editingHistoryMeta.id, e.target.tags.value.split(',').map(s=>s.trim()).filter(Boolean), e.target.notes.value);
                  }}>
                    <div className="space-y-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Tags (comma separated)</label>
                        <input name="tags" defaultValue={(editingHistoryMeta.tags || []).join(', ')} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-purple-500/50" placeholder="e.g. reviewed, false-positive" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Notes</label>
                        <textarea name="notes" defaultValue={editingHistoryMeta.notes || ''} className="w-full h-24 bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-purple-500/50 resize-none" placeholder="Add forensic auditor notes here..."></textarea>
                      </div>
                    </div>
                    <button type="submit" className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black rounded shadow-lg shadow-purple-500/20 active:scale-95 transition-all text-[10px] uppercase tracking-widest">
                      Save Meta
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
`;

code = code.replace('{/* Export Modal */}', editMetaModalCode + '\n          {/* Export Modal */}');


const historyItemButton = `
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingHistoryMeta(h);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-purple-500/20 text-[9px] font-black uppercase text-slate-400 hover:text-purple-500 transition-all border border-slate-700 hover:border-purple-500/30 ml-2"
                          >
                            Meta
                          </button>
                          <button
                            onClick={(e) => {
`;
code = code.replace('<button\n                            onClick={(e) => {\n                              e.stopPropagation();\n                              setCompareReport(h);', historyItemButton);

// Also render tags below History item!
const historyTagsCode = `
                          <p className="text-[9px] text-slate-600 font-mono mt-1">
                            {new Date(h.timestamp).toLocaleString()} •{" "}
                            {h.detected_language.toUpperCase()}
                          </p>
                          {h.tags && h.tags.length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {h.tags.map(t => <span className="bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded shadow-sm">{t}</span>)}
                            </div>
                          )}
`;
code = code.replace('<p className="text-[9px] text-slate-600 font-mono mt-1">\n                            {new Date(h.timestamp).toLocaleString()} •{" "}\n                            {h.detected_language.toUpperCase()}\n                          </p>', historyTagsCode);


fs.writeFileSync('src/App.tsx', code);
