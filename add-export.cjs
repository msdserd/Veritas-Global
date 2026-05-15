const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const exportStateCode = `
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exportFields, setExportFields] = useState({
    verdict: true,
    metrics: true,
    issues: true,
    history: false
  });

  const exportToFile = (format) => {
    let dataToExport = exportFields.history ? history : [report].filter(Boolean);
    if (!dataToExport.length) return;

    const filteredData = dataToExport.map(r => {
      const obj = {};
      obj.id = r.id;
      obj.timestamp = r.timestamp;
      obj.document_type = r.document_type;
      
      if (exportFields.verdict) {
        obj.overall_verdict = r.overall_verdict;
        obj.risk_level = r.risk_level;
      }
      if (exportFields.metrics) {
        obj.ai_probability = r.ai_probability;
        obj.integrity_score = r.integrity_score;
        obj.accuracy_score = r.accuracy_score;
      }
      if (exportFields.issues) {
        obj.accuracy_issues = r.accuracy_issues;
        obj.structural_issues = r.structural_issues;
        obj.ethics_issues = r.ethics_issues;
      }
      return obj;
    });

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(filteredData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = \`veritas_export_\${Date.now()}.json\`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (format === 'csv') {
      const headers = ['ID', 'Timestamp', 'Type', 'Verdict', 'Risk', 'AI Prob', 'Integrity', 'Accuracy', 'Total Issues'];
      const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\\n"
        + filteredData.map(e => {
          return \`\${e.id},\${e.timestamp},\${e.document_type || ''},"\${(e.overall_verdict || '').replace(/"/g, '""')}",\${e.risk_level || ''},\${e.ai_probability || ''},\${e.integrity_score || ''},\${e.accuracy_score || ''},\${(e.accuracy_issues?.length || 0) + (e.structural_issues?.length || 0)}\`;
        }).join("\\n");
        
      const encodedUri = encodeURI(csvContent);
      const a = document.createElement("a");
      a.setAttribute("href", encodedUri);
      a.setAttribute("download", \`veritas_export_\${Date.now()}.csv\`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (format === 'pdf') {
      window.print();
    }
    setShowExportOptions(false);
  };
`;

code = code.replace('const [isSharing, setIsSharing] = useState(false);', exportStateCode + '\n  const [isSharing, setIsSharing] = useState(false);');
fs.writeFileSync('src/App.tsx', code);
