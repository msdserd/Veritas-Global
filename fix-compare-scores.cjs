const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const currentReportMetrics = `
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-blue-500">INTEGRITY SCORE</span>
                        <span className="text-slate-400 font-mono text-sm">{report.integrity_score}%</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-amber-500">ACCURACY SCORE</span>
                        <span className="text-slate-400 font-mono text-sm">{report.accuracy_score}%</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-blue-500">CITATION SCORE</span>
                        <span className="text-slate-400 font-mono text-sm">{report.reference_score}%</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-rose-500">HALLUCINATIONS SCORE</span>
                        <span className="text-slate-400 font-mono text-sm">{report.hallucination_score}%</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-emerald-500">ETHICS SCORE</span>
                        <span className="text-slate-400 font-mono text-sm">{report.ethics_score}%</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-purple-500">LINGUISTIC SCORE</span>
                        <span className="text-slate-400 font-mono text-sm">{report.linguistic_score}%</span>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                        <p className="text-[9px] uppercase font-black tracking-widest text-slate-500 mb-2">Identified Issues</p>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-amber-500">ACCURACY</span>
                          <span className="text-slate-400">{report.accuracy_issues.length} DETECTED</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-blue-500">CITATION</span>
                          <span className="text-slate-400">{report.reference_issues.length} DETECTED</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-rose-500">HALLUCINATIONS</span>
                          <span className="text-slate-400">{report.hallucinations.length} DETECTED</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-emerald-500">ETHICS</span>
                          <span className="text-slate-400">{report.ethics_issues.length} DETECTED</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-purple-500">LINGUISTIC</span>
                          <span className="text-slate-400">{report.linguistic_nuances?.length || 0} DETECTED</span>
                        </div>
                      </div>
                    </div>
`;

code = code.replace(
  /<div className="space-y-2">\s*<div className="flex justify-between items-center text-\[10px\] uppercase font-black tracking-widest">\s*<span className="text-amber-500">ACCURACY ISSUES<\/span>[\s\S]*?<div className="mt-4 pt-6 border-t border-slate-800">/,
  currentReportMetrics + '\n                    <div className="mt-4 pt-6 border-t border-slate-800">'
);


const comparedReportMetrics = `
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-blue-500">INTEGRITY SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.integrity_score}%</span>
                          {report.integrity_score !== compareReport.integrity_score && (
                            <span className={\`text-[10px] font-mono \${compareReport.integrity_score > report.integrity_score ? "text-emerald-500" : "text-rose-500"}\`}>
                              ({compareReport.integrity_score > report.integrity_score ? "+" : ""}{compareReport.integrity_score - report.integrity_score}%)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-amber-500">ACCURACY SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.accuracy_score}%</span>
                          {report.accuracy_score !== compareReport.accuracy_score && (
                            <span className={\`text-[10px] font-mono \${compareReport.accuracy_score > report.accuracy_score ? "text-emerald-500" : "text-rose-500"}\`}>
                              ({compareReport.accuracy_score > report.accuracy_score ? "+" : ""}{compareReport.accuracy_score - report.accuracy_score}%)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-blue-500">CITATION SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.reference_score}%</span>
                          {report.reference_score !== compareReport.reference_score && (
                            <span className={\`text-[10px] font-mono \${compareReport.reference_score > report.reference_score ? "text-emerald-500" : "text-rose-500"}\`}>
                              ({compareReport.reference_score > report.reference_score ? "+" : ""}{compareReport.reference_score - report.reference_score}%)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-rose-500">HALLUCINATIONS SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.hallucination_score}%</span>
                          {report.hallucination_score !== compareReport.hallucination_score && (
                            <span className={\`text-[10px] font-mono \${compareReport.hallucination_score > report.hallucination_score ? "text-emerald-500" : "text-rose-500"}\`}>
                              ({compareReport.hallucination_score > report.hallucination_score ? "+" : ""}{compareReport.hallucination_score - report.hallucination_score}%)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-emerald-500">ETHICS SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.ethics_score}%</span>
                          {report.ethics_score !== compareReport.ethics_score && (
                            <span className={\`text-[10px] font-mono \${compareReport.ethics_score > report.ethics_score ? "text-emerald-500" : "text-rose-500"}\`}>
                              ({compareReport.ethics_score > report.ethics_score ? "+" : ""}{compareReport.ethics_score - report.ethics_score}%)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-purple-500">LINGUISTIC SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.linguistic_score}%</span>
                          {report.linguistic_score !== compareReport.linguistic_score && (
                            <span className={\`text-[10px] font-mono \${compareReport.linguistic_score > report.linguistic_score ? "text-emerald-500" : "text-rose-500"}\`}>
                              ({compareReport.linguistic_score > report.linguistic_score ? "+" : ""}{compareReport.linguistic_score - report.linguistic_score}%)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                        <p className="text-[9px] uppercase font-black tracking-widest text-slate-500 mb-2">Identified Issues</p>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-amber-500">ACCURACY</span>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.accuracy_issues.length} DETECTED</span>
                            {report.accuracy_issues.length !== compareReport.accuracy_issues.length && (
                              <span className={\`text-[9px] font-mono \${compareReport.accuracy_issues.length < report.accuracy_issues.length ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({compareReport.accuracy_issues.length > report.accuracy_issues.length ? '+' : ''}{compareReport.accuracy_issues.length - report.accuracy_issues.length})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-blue-500">CITATION</span>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.reference_issues.length} DETECTED</span>
                            {report.reference_issues.length !== compareReport.reference_issues.length && (
                              <span className={\`text-[9px] font-mono \${compareReport.reference_issues.length < report.reference_issues.length ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({compareReport.reference_issues.length > report.reference_issues.length ? '+' : ''}{compareReport.reference_issues.length - report.reference_issues.length})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-rose-500">HALLUCINATIONS</span>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.hallucinations.length} DETECTED</span>
                            {report.hallucinations.length !== compareReport.hallucinations.length && (
                              <span className={\`text-[9px] font-mono \${compareReport.hallucinations.length < report.hallucinations.length ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({compareReport.hallucinations.length > report.hallucinations.length ? '+' : ''}{compareReport.hallucinations.length - report.hallucinations.length})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-emerald-500">ETHICS</span>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.ethics_issues.length} DETECTED</span>
                            {report.ethics_issues.length !== compareReport.ethics_issues.length && (
                              <span className={\`text-[9px] font-mono \${compareReport.ethics_issues.length < report.ethics_issues.length ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({compareReport.ethics_issues.length > report.ethics_issues.length ? '+' : ''}{compareReport.ethics_issues.length - report.ethics_issues.length})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-purple-500">LINGUISTIC</span>
                           <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.linguistic_nuances?.length || 0} DETECTED</span>
                            {(report.linguistic_nuances?.length || 0) !== (compareReport.linguistic_nuances?.length || 0) && (
                              <span className={\`text-[9px] font-mono \${(compareReport.linguistic_nuances?.length || 0) < (report.linguistic_nuances?.length || 0) ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({(compareReport.linguistic_nuances?.length || 0) > (report.linguistic_nuances?.length || 0) ? '+' : ''}{(compareReport.linguistic_nuances?.length || 0) - (report.linguistic_nuances?.length || 0)})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
`;

code = code.replace(
  /<div className="space-y-2">\s*<div className="flex justify-between items-center text-\[10px\] uppercase font-black tracking-widest">\s*<span className="text-amber-500">ACCURACY ISSUES<\/span>[\s\S]*?<div className="mt-4 pt-6 border-t border-slate-800">/,
  comparedReportMetrics + '\n                    <div className="mt-4 pt-6 border-t border-slate-800">'
);

fs.writeFileSync('src/App.tsx', code);
