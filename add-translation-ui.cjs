const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Inject the translation controls right after the <motion.div key="tab-verdict" ...> label block, or right inside the verdict tab div.
// It starts with:
//                          className="space-y-10"
//                        >
//                          <div>

const replacement = \`                          className="space-y-10"
                        >
                          {/* Translation Controls */}
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-900/50 border border-slate-800 rounded-xl">
                            <div className="flex items-center gap-2 text-slate-400">
                              <Languages className="w-4 h-4 text-blue-500" />
                              <span className="text-[10px] font-black tracking-widest uppercase">Translate Verdict</span>
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                              <select
                                value={translationTargetLang}
                                onChange={(e) => setTranslationTargetLang(e.target.value)}
                                className="bg-slate-950 border border-slate-700 text-slate-300 text-[10px] font-black tracking-widest uppercase rounded px-3 py-2 outline-none focus:border-blue-500 flex-1 sm:flex-none"
                              >
                                {LANGUAGES.filter(l => l.code !== "auto").map((l) => (
                                  <option key={l.code} value={l.code}>{l.label}</option>
                                ))}
                              </select>
                              <button
                                onClick={handleTranslate}
                                disabled={isTranslating || !translationTargetLang}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-[10px] font-black tracking-widest uppercase rounded flex items-center gap-2 transition-all shadow-lg disabled:shadow-none"
                              >
                                {isTranslating ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <span>Translate</span>
                                )}
                              </button>
                            </div>
                          </div>

                          <div>\`;

code = code.replace(
  /                          className="space-y-10"\\n                        >\\n                          <div>/,
  replacement
);

// Replace mapping of actions
// {report.recommended_actions.map((action, i) => (
// with
// {(translatedActions || report.recommended_actions).map((action, i) => (

code = code.replace(
  /\{report\.recommended_actions\.map\(\(action, i\) => \(/,
  /\{(translatedActions || report.recommended_actions).map((action, i) => (/
);

// Replace overall verdict
// "{report.overall_verdict}"
// with
// "{translatedVerdict || report.overall_verdict}"

code = code.replace(
  /                        "\{report\.overall_verdict\}"/,
  /                        "{translatedVerdict || report.overall_verdict}"/
);

fs.writeFileSync('src/App.tsx', code);
