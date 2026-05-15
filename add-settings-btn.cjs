const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const settingsButtonCode = `
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700 transition-all group shadow-sm"
              title="System Settings"
            >
              <Settings className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 group-hover:text-white hidden sm:inline">
                SETTINGS
              </span>
            </button>
            <button
              onClick={() => setShowHistory(true)}
`;

code = code.replace('<button\n              onClick={() => setShowHistory(true)}', settingsButtonCode);
fs.writeFileSync('src/App.tsx', code);
