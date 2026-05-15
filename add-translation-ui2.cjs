const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const str1 = 'className="space-y-10"\\n                        >\\n                          <div>';

const rep1 = 'className="space-y-10"\\n                        >\\n                          {/* Translation Controls */}\\n                          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-900/50 border border-slate-800 rounded-xl">\\n                            <div className="flex items-center gap-2 text-slate-400">\\n                              <Languages className="w-4 h-4 text-blue-500" />\\n                              <span className="text-[10px] font-black tracking-widest uppercase">Translate Verdict</span>\\n                            </div>\\n                            <div className="flex items-center gap-2 w-full sm:w-auto">\\n                              <select\\n                                value={translationTargetLang}\\n                                onChange={(e) => setTranslationTargetLang(e.target.value)}\\n                                className="bg-slate-950 border border-slate-700 text-slate-300 text-[10px] font-black tracking-widest uppercase rounded px-3 py-2 outline-none focus:border-blue-500 flex-1 sm:flex-none"\\n                              >\\n                                {LANGUAGES.filter(l => l.code !== "auto").map((l) => (\\n                                  <option key={l.code} value={l.code}>{l.label}</option>\\n                                ))}\\n                              </select>\\n                              <button\\n                                onClick={handleTranslate}\\n                                disabled={isTranslating || !translationTargetLang}\\n                                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-black tracking-widest uppercase rounded flex items-center gap-2 transition-all shadow-lg disabled:shadow-none"\\n                              >\\n                                {isTranslating ? (\\n                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />\\n                                ) : (\\n                                  <span>Translate</span>\\n                                )}\\n                              </button>\\n                            </div>\\n                          </div>\\n                          <div>';

code = code.replace(str1, rep1);

code = code.replace(
  '{report.recommended_actions.map((action, i) => (',
  '{(translatedActions || report.recommended_actions).map((action, i) => ('
);

code = code.replace(
  '"{report.overall_verdict}"',
  '"{translatedVerdict || report.overall_verdict}"'
);

fs.writeFileSync('src/App.tsx', code);
