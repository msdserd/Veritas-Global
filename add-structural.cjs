const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const structuralCurrent = `
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-slate-400">STRUCTURAL</span>
                          <span className="text-slate-400">{report.structural_issues?.length || 0} DETECTED</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-6 border-t border-slate-800">
`;

code = code.replace(
  /<div className="flex justify-between items-center text-\[9px\] uppercase font-bold tracking-wider">\s*<span className="text-purple-500">LINGUISTIC<\/span>\s*<span className="text-slate-400">\{report\.linguistic_nuances\?\.length \|\| 0\} DETECTED<\/span>\s*<\/div>\s*<\/div>\s*<\/div>\s*<div className="mt-4 pt-6 border-t border-slate-800">/,
  `<div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-purple-500">LINGUISTIC</span>
                          <span className="text-slate-400">{report.linguistic_nuances?.length || 0} DETECTED</span>
                        </div>` + '\n' + structuralCurrent
);

const structuralCompared = `
                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-slate-400">STRUCTURAL</span>
                           <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.structural_issues?.length || 0} DETECTED</span>
                            {(report.structural_issues?.length || 0) !== (compareReport.structural_issues?.length || 0) && (
                              <span className={\`text-[9px] font-mono \${(compareReport.structural_issues?.length || 0) < (report.structural_issues?.length || 0) ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({(compareReport.structural_issues?.length || 0) > (report.structural_issues?.length || 0) ? '+' : ''}{(compareReport.structural_issues?.length || 0) - (report.structural_issues?.length || 0)})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-6 border-t border-slate-800">
`;

code = code.replace(
  /<div className="flex justify-between items-center text-\[9px\] uppercase font-bold tracking-wider">\s*<span className="text-purple-500">LINGUISTIC<\/span>[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<div className="mt-4 pt-6 border-t border-slate-800">/,
  `<div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-purple-500">LINGUISTIC</span>
                           <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.linguistic_nuances?.length || 0} DETECTED</span>
                            {(report.linguistic_nuances?.length || 0) !== (compareReport.linguistic_nuances?.length || 0) && (
                              <span className={\`text-[9px] font-mono \${(compareReport.linguistic_nuances?.length || 0) < (report.linguistic_nuances?.length || 0) ? 'text-emerald-500' : 'text-rose-500'}\`}>
                                ({(compareReport.linguistic_nuances?.length || 0) > (report.linguistic_nuances?.length || 0) ? '+' : ''}{(compareReport.linguistic_nuances?.length || 0) - (report.linguistic_nuances?.length || 0)})
                              </span>
                            )}
                          </div>
                        </div>` + '\n' + structuralCompared
);

fs.writeFileSync('src/App.tsx', code);
