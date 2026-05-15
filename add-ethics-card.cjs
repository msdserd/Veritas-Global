const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const ethicsCardCode = `
const EthicsCard = ({ issue, computedSeverity }: { issue: Issue; computedSeverity?: "low" | "medium" | "high" }) => {
  const meta = {
    low: { color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20", char: "L" },
    medium: { color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20", char: "M" },
    high: { color: "text-red-500", bg: "bg-red-500/20", border: "border-red-500/20", char: "H" },
  };

  const actualSeverity = computedSeverity || issue.severity || "low";
  const style = meta[actualSeverity] || meta.low;

  const getCategoryDetails = () => {
    switch (issue.category) {
      case "fairness":
        return {
          icon: <Scale className="w-3.5 h-3.5" />,
          label: "Fairness",
          tooltip: "Issues related to equitable treatment and non-discrimination.",
          color: "text-indigo-500",
          bg: "bg-indigo-500/10",
          border: "border-indigo-500/20",
        };
      case "bias":
        return {
          icon: <Gavel className="w-3.5 h-3.5" />,
          label: "Bias",
          tooltip: "Detected prejudices or skewed perspectives.",
          color: "text-rose-500",
          bg: "bg-rose-500/10",
          border: "border-rose-500/20",
        };
      case "transparency":
        return {
          icon: <Search className="w-3.5 h-3.5" />,
          label: "Transparency",
          tooltip: "Lack of clarity or obscured intentions.",
          color: "text-cyan-500",
          bg: "bg-cyan-500/10",
          border: "border-cyan-500/20",
        };
      case "unverified_claim":
        return {
          icon: <ShieldAlert className="w-3.5 h-3.5" />,
          label: "Unverified Claim",
          tooltip: "Statements lacking supporting evidence.",
          color: "text-amber-500",
          bg: "bg-amber-500/10",
          border: "border-amber-500/20",
        };
      case "grammatical_error":
        return {
          icon: <Languages className="w-3.5 h-3.5" />,
          label: "Grammatical Error",
          tooltip: "Language structural or syntactical issues.",
          color: "text-fuchsia-500",
          bg: "bg-fuchsia-500/10",
          border: "border-fuchsia-500/20",
        };
      default:
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5" />,
          label: issue.category
            ? issue.category.toUpperCase().replace(/_/g, " ")
            : "Ethics Issue",
          tooltip: "Potential ethical violation or red flag.",
          color: "text-slate-400",
          bg: "bg-slate-400/10",
          border: "border-slate-400/20",
        };
    }
  };

  const catDetails = getCategoryDetails();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01, x: 4 }}
      className="p-4 bg-slate-900/50 border border-slate-800 rounded-lg flex flex-col gap-3 hover:border-slate-700 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className={\`w-6 h-6 rounded \${style.bg} flex items-center justify-center \${style.color} text-xs font-bold shrink-0 shadow-inner\`}
            title={\`Severity: \${actualSeverity.toUpperCase()}\`}
          >
            {style.char}
          </div>
          <div className="flex items-center gap-2">
            <p className="font-bold text-slate-100 group-hover:text-white transition-colors text-sm">
              {issue.issue}
            </p>
            {issue.score !== undefined && (
              <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded flex items-center shrink-0">
                SCR: {issue.score}
              </span>
            )}
          </div>
        </div>

        {/* Category Prominent Badge */}
        <div
          className={\`flex items-center gap-1.5 px-2.5 py-1 rounded-md border \${catDetails.bg} \${catDetails.border} \${catDetails.color} group relative cursor-help shrink-0\`}
        >
          {catDetails.icon}
          <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">
            {catDetails.label}
          </span>
          <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-slate-800 text-[10px] text-slate-300 rounded shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10 border border-slate-700">
            {catDetails.tooltip}
          </div>
        </div>
      </div>

      {issue.excerpt && (
        <div className="mt-1">
          <p className="text-xs text-slate-400 italic leading-relaxed bg-black/20 p-2 rounded border-l-2 border-slate-700">
            "{issue.excerpt}"
          </p>
        </div>
      )}
    </motion.div>
  );
};
`;

code = code.replace(
  /const IssueCard = \(\{ issue, computedSeverity \}: \{ issue: Issue; computedSeverity\?: "low" \| "medium" \| "high" \}\) => \{/,
  ethicsCardCode + '\nconst IssueCard = ({ issue, computedSeverity }: { issue: Issue; computedSeverity?: "low" | "medium" | "high" }) => {'
);


code = code.replace(
  /<IssueCard issue=\{iss\} computedSeverity=\{getSeverity\(iss\)\} \/>/g,
  function(match, offset, string) {
    if (string.substring(offset - 600, offset).includes("ETHICS CATEGORY:")) {
      return '<EthicsCard issue={iss} computedSeverity={getSeverity(iss)} />';
    }
    return match;
  }
);
fs.writeFileSync('src/App.tsx', code);
