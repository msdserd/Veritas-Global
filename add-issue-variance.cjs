const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const detailedIssueComparison = `
                <div className="mt-8 pt-8 border-t border-slate-800">
                  <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <FileSearch className="w-4 h-4 text-purple-500" />
                    Issue Variance Analysis (Summary)
                  </h3>

                  <div className="space-y-6">
                    {['accuracy_issues', 'reference_issues', 'hallucinations', 'ethics_issues', 'linguistic_nuances', 'structural_issues'].map((key) => {
                      const currentIssues = report[key] || [];
                      const comparedIssues = compareReport[key] || [];
                      
                      if (currentIssues.length === 0 && comparedIssues.length === 0) return null;
                      
                      const formatLabel = (k) => k.replace(/_/g, ' ').toUpperCase();
                      
                      return (
                        <div key={key} className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                          <h4 className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4">{formatLabel(key)}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                            <div>
                              <p className="text-[9px] uppercase font-bold text-slate-500 mb-2 tracking-widest">Current ({(currentIssues).length})</p>
                              {currentIssues.length > 0 ? (
                                <ul className="space-y-2">
                                  {currentIssues.map((iss, i) => (
                                    <li key={i} className="text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-800/50">
                                      <span className="font-bold text-slate-300 block mb-1">{iss.issue}</span>
                                      <span className="text-[10px] text-slate-500 line-clamp-1">{iss.excerpt}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-slate-600 italic">No {formatLabel(key).toLowerCase()} detected.</p>
                              )}
                            </div>
                            <div className="pt-4 md:pt-0 md:pl-4">
                              <p className="text-[9px] uppercase font-bold text-slate-500 mb-2 tracking-widest">Compared ({(comparedIssues).length})</p>
                              {comparedIssues.length > 0 ? (
                                <ul className="space-y-2">
                                  {comparedIssues.map((iss, i) => (
                                    <li key={i} className="text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-800/50">
                                      <span className="font-bold text-slate-300 block mb-1">{iss.issue}</span>
                                      <span className="text-[10px] text-slate-500 line-clamp-1">{iss.excerpt}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-slate-600 italic">No {formatLabel(key).toLowerCase()} detected.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
`;

code = code.replace(
  /<\/div>\s*<\/div>\s*<\/motion.div>\s*<\/motion.div>\s*\)}\s*<\/AnimatePresence>/g,
  function(match, offset, string) {
    if (offset > 1000) {
      if (string.substring(offset - 100, offset).includes("COMPARED REPORT") || string.substring(offset - 600, offset).includes("COMPARED REPORT")) {
        return detailedIssueComparison;
      }
    }
    return match;
  }
);

fs.writeFileSync('src/App.tsx', code);
