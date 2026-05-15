const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const exportButtonCode = `
                      <button
                        onClick={() => setShowExportOptions(true)}
                        className="flex items-center justify-center h-10 px-4 gap-2 bg-slate-800/50 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition lg:whitespace-nowrap shrink-0"
                        title="Export Report"
                      >
                        <Download className="w-4 h-4" />
                        <span className="text-[10px] font-black tracking-widest uppercase hidden lg:inline">Export</span>
                      </button>
                      <button
                        onClick={handleShare}
`;

code = code.replace('<button\n                        onClick={handleShare}', exportButtonCode);
fs.writeFileSync('src/App.tsx', code);
