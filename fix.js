const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace(/iss\.severity === severityFilter/g, 'getSeverity(iss) === severityFilter');
code = code.replace(/<IssueCard issue=\{iss\} \/>/g, '<IssueCard issue={iss} computedSeverity={getSeverity(iss)} />');
code = code.replace(/<HallucinationCard issue=\{iss\} \/>/g, '<HallucinationCard issue={iss} computedSeverity={getSeverity(iss)} />');
fs.writeFileSync('src/App.tsx', code);
