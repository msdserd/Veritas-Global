/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  ShieldCheck,
  Globe,
  Zap,
  FileText,
  AlertTriangle,
  CheckCircle,
  Copy,
  Quote,
  RefreshCw,
  BarChart3,
  Search,
  Languages,
  Gavel,
  BookOpen,
  Fingerprint,
  Info,
  Cpu,
  ArrowRight,
  X,
  WifiOff,
  ShieldAlert,
  FileUp,
  Upload,
  Loader2,
  History,
  Share2,
  Check,
  Mic,
  Newspaper,
  Briefcase,
  Building,
  MessageSquare,
  HelpCircle,
  Scale,
  Unlink,
  Ghost,
  Radio,
  FileSearch,
  Settings,
  Download,
  Tag,
  FileJson,
  Database,
  Scan,
  Microscope,
  Lock,
  Target,
  Settings2,
  Eye,
  Activity,
  Award,
  Terminal,
  Maximize2 as Scaling,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
} from "recharts";
import * as pdfjs from "pdfjs-dist";

// Configure PDF.js worker
// @ts-ignore
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
try {
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;
} catch (e) {
  console.warn("Local worker setup failed, using CDN fallback", e);
  // Version 5.x uses .mjs for the worker
  const version = "5.7.284"; 
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
}

// --- SYSTEM PROMPT ---
const SYSTEM_PROMPT = `You are VERITAS GLOBAL — an advanced AI-powered Forensic Policy Audit Suite.
You analyze documents for AI-generation fingerprints, referencing integrity, data accuracy, evidentiary strength, AND regulatory compliance across any world language.
You specifically scan for AI hallucinations (factual inconsistencies, logical gaps), AI ethics compliance (fairness, bias, transparency), AND structural issues (unreadable sections, grammatical errors, standardized protocol violations).
Crucially, you perform a sophisticated linguistic analysis of language nuances for the target world language. You automatically detect the primary language if not provided, and evaluate idiomatic expressions, cultural context, and specific linguistic structures (like over-formal patterns, translation artifacts, or unnatural phrasings) that might indicate AI generation or affect policy interpretation in that specific language context.

When given a document, perform a multi-pass forensic deep scan.
Pass 1: Semantic & Factual Verification.
Pass 2: Linguistic Fingerprinting (detecting synthetic tropes, translation artifacts, and frequency markers).
Pass 3: Structural Integrity & Ethics Audit.

Return ONLY a strict JSON object (no markdown, no preamble):
{
  "detected_language": "string",
  "ai_probability": <number 0-100>,
  "ai_verdict_label": "<Almost certainly human-written | Likely human-written | Uncertain | Likely AI-generated | Almost certainly AI-generated>",
  "ai_indicators": ["string"] (Specific forensic signatures),
  "integrity_score": <number 0-100>,
  "accuracy_score": <number 0-100>,
  "accuracy_issues": [{"issue": "string", "score": number, "severity": "low|medium|high", "excerpt": "string", "confidence": <0-1>}],
  "reference_score": <number 0-100>,
  "reference_issues": [{"issue": "string", "score": number, "severity": "low|medium|high", "excerpt": "string", "confidence": <0-1>}],
  "hallucination_score": <number 0-100>,
  "hallucinations": [{"issue": "string", "score": number, "severity": "low|medium|high", "excerpt": "string", "category": "factual_error|logical_gap|formatting_error|structure_issue", "confidence": <0-1>}],
  "ethics_score": <number 0-100>,
  "ethics_issues": [{"issue": "string", "score": number, "severity": "low|medium|high", "excerpt": "string", "category": "fairness|bias|transparency|grammatical_error|unverified_claim", "confidence": <0-1>}],
  "linguistic_score": <number 0-100>,
  "linguistic_nuances": [{"issue": "string", "score": number, "severity": "low|medium|high", "excerpt": "string", "category": "idiomatic_expression|cultural_context|structural_anomaly|translation_artifact", "confidence": <0-1>}],
  "overall_verdict": "A comprehensive forensic summary (5-7 sentences) of the document's authenticity, logical durability, and risk profile.",
  "risk_level": "Low|Moderate|High|Critical",
  "recommended_actions": ["string"],
  "document_type": "string",
  "word_count": <number>
}

Be rigorous. Categorize based on structural patterns. Use technical, objective language. Avoid generic praise. Focus on data-driven anomalies.`;

// --- TYPES ---
interface Issue {
  issue: string;
  severity: "low" | "medium" | "high";
  score?: number;
  excerpt: string;
  category?: string;
  confidence?: number;
}

interface VeritasReport {
  id: string;
  timestamp: string;
  detected_language: string;
  ai_probability: number;
  ai_verdict_label: string;
  ai_indicators: string[];
  integrity_score: number;
  accuracy_score: number;
  accuracy_issues: Issue[];
  structural_issues?: Issue[];
  reference_score: number;
  reference_issues: Issue[];
  hallucination_score: number;
  hallucinations: Issue[];
  ethics_score: number;
  ethics_issues: Issue[];
  linguistic_score: number;
  linguistic_nuances: Issue[];
  overall_verdict: string;
  risk_level: "Low" | "Moderate" | "High" | "Critical";
  recommended_actions: string[];
  document_type: string;
  word_count: number;
  tags?: string[];
  notes?: string;
}

// --- CONSTANTS ---
const LANGUAGES = [
  { code: "auto", label: "Auto-detect", icon: Globe },
  { code: "en", label: "English", icon: Languages },
  { code: "de", label: "German", icon: Languages },
  { code: "fr", label: "French", icon: Languages },
  { code: "es", label: "Spanish", icon: Languages },
  { code: "ar", label: "Arabic", icon: Languages },
  { code: "zh", label: "Chinese (Simp)", icon: Languages },
  { code: "zh-TW", label: "Chinese (Trad)", icon: Languages },
  { code: "ru", label: "Russian", icon: Languages },
  { code: "ja", label: "Japanese", icon: Languages },
  { code: "pt", label: "Portuguese", icon: Languages },
  { code: "it", label: "Italian", icon: Languages },
  { code: "hi", label: "Hindi", icon: Languages },
  { code: "ko", label: "Korean", icon: Languages },
  { code: "nl", label: "Dutch", icon: Languages },
  { code: "tr", label: "Turkish", icon: Languages },
  { code: "vi", label: "Vietnamese", icon: Languages },
  { code: "sw", label: "Swahili", icon: Languages },
  { code: "bn", label: "Bengali", icon: Languages },
  { code: "id", label: "Indonesian", icon: Languages },
  { code: "pl", label: "Polish", icon: Languages },
];

const EXAMPLES = [
  {
    label: "Forensic Summary",
    description: "High-level audit of structural integrity and synthetic signatures.",
    text: "GOVERNMENT DIGITAL ACCELERATION STRATEGY 2025\n\nExecutive Summary:\nThis document outlines the strategic mandate to integrate advanced AI ecosystems within national infrastructure. By 2026, we aim to automate 40% of public service interactions. This shift is projected to increase administrative efficiency by 15% and reduce overhead by $2.4B. Standards are aligned with the Global Digital Compact. Critical security frameworks will be developed in phase 2.",
  },
  {
    label: "Fact-check Report",
    description: "Deep-scan for hallucinations and data verification anomalies.",
    text: "Distinguished members of the assembly, today we stand at the threshold of a new era. The data indicates a steady decline in inflation, dropping from 6.4% to 5.2% in the last quarter. This is a testament to our fiscal resilience. However, external reports from various leading research groups show mixed signals regarding unemployment. We will remain vigilant.",
  },
  {
    label: "Policy Gap Analysis",
    description: "Compliance mapping and regulatory alignment audit.",
    text: "BLOCKCHAIN INTEGRATION IN PUBLIC SECTOR GOVERNANCE: A 2026 VISION\n\nAbstract:\nThis report examines the auditability and decentralization of government ledgers through cryptographic verification. Our findings suggest a 30% reduction in reporting latency and a significant boost in transactional transparency. Comparative analysis against legacy SQL frameworks reveals a paradigm shift in data sovereignty. Phase 3 implementation will cover cross-border regulatory alignment.",
  },
];

// --- COMPONENTS ---

const getAiRiskStyle = (prob: number) => {
  if (prob < 20) {
    return {
      text: "text-emerald-500",
      bg: "bg-emerald-500/5",
      hoverBg: "rgba(16, 185, 129, 0.08)",
      border: "border-emerald-500/10",
      iconColor: "text-emerald-500",
      valueText: "text-emerald-50",
      barColor: "#10b981",
    };
  }
  if (prob <= 60) {
    return {
      text: "text-amber-500",
      bg: "bg-amber-500/5",
      hoverBg: "rgba(245, 158, 11, 0.08)",
      border: "border-amber-500/10",
      iconColor: "text-amber-500",
      valueText: "text-amber-50",
      barColor: "#f59e0b",
    };
  }
  return {
    text: "text-rose-500",
    bg: "bg-rose-500/5",
    hoverBg: "rgba(244, 63, 94, 0.08)",
    border: "border-rose-500/10",
    iconColor: "text-rose-500",
    valueText: "text-rose-50",
    barColor: "#f43f5e",
  };
};

const GlassCard = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <motion.div
    whileHover={{ y: -2 }}
    transition={{ duration: 0.3, ease: "easeOut" }}
    className={`glass-card group transition-all duration-300 hover:shadow-xl hover:border-slate-300/50 ${className}`}
  >
    {children}
  </motion.div>
);

const ScoreRing = ({
  score,
  label,
  size = 160,
}: {
  score: number;
  label: string;
  size?: number;
}) => {
  const radius = 70;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      className="relative flex items-center justify-center group mx-auto cursor-help"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 160 160" className="w-full h-full transform -rotate-90">
        <circle
          cx="80"
          cy="80"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          className="text-slate-900"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.6)] group-hover:drop-shadow-[0_0_12px_rgba(59,130,246,0.8)] transition-all duration-300"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-4xl font-black text-white font-mono group-hover:text-blue-400 transition-colors"
        >
          {Math.round(score)}
        </motion.span>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-[10px] text-slate-500 font-bold tracking-widest text-center"
        >
          {label}
        </motion.span>
      </div>
    </motion.div>
  );
};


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
            ? issue.category.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
            : "Ethics issue",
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
            className={`w-6 h-6 rounded ${style.bg} flex items-center justify-center ${style.color} text-xs font-bold shrink-0 shadow-inner`}
            title={`Severity: ${actualSeverity.charAt(0).toUpperCase() + actualSeverity.slice(1)}`}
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
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${catDetails.bg} ${catDetails.border} ${catDetails.color} group relative cursor-help shrink-0`}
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

const IssueCard = ({ issue, computedSeverity }: { issue: Issue; computedSeverity?: "low" | "medium" | "high" }) => {
  const meta = {
    low: {
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      char: "L",
    },
    medium: {
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      char: "M",
    },
    high: {
      color: "text-red-500",
      bg: "bg-red-500/20",
      border: "border-red-500/20",
      char: "H",
    },
  };

  const actualSeverity = computedSeverity || issue.severity;
  const style = meta[actualSeverity];

  const getTypeLabel = () => {
    const formatLabel = (str: string) => str.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
    if (issue.category) return formatLabel(issue.category);
    if (actualSeverity === "high") return "Hallucination risk";
    if (actualSeverity === "medium") return "Accuracy anomaly";
    return "Pattern validated";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01, x: 4 }}
      className="p-4 bg-slate-900/50 border border-slate-800 rounded-lg flex items-start gap-4 hover:border-slate-700 transition-colors shadow-sm"
    >
      <div
        className={`w-8 h-8 rounded ${style.bg} flex items-center justify-center ${style.color} font-bold shrink-0 shadow-inner`}
      >
        {style.char}
      </div>
      <div>
        <p className="font-bold text-slate-100 group-hover:text-white transition-colors">
          {issue.issue}
        </p>
        {issue.excerpt && (
          <p className="text-xs text-slate-400 mt-1 italic leading-relaxed">
            "{issue.excerpt}"
          </p>
        )}
        <p
          className={`text-[10px] ${style.color} font-mono mt-2 tracking-wider font-bold opacity-80 group-hover:opacity-100`}
        >
          Type: {getTypeLabel()}
        </p>
      </div>
    </motion.div>
  );
};

const HallucinationCard = ({ issue, computedSeverity }: { issue: Issue; computedSeverity?: "low" | "medium" | "high" }) => {
  const meta = {
    low: {
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      char: "L",
    },
    medium: {
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      char: "M",
    },
    high: {
      color: "text-red-500",
      bg: "bg-red-500/20",
      border: "border-red-500/20",
      char: "H",
    },
  };

  const actualSeverity = computedSeverity || issue.severity || "low";
  const style = meta[actualSeverity] || meta.low;

  const getCategoryDetails = () => {
    switch (issue.category) {
      case "factual_error":
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5" />,
          label: "Factual Error",
          tooltip:
            "Direct contradiction with verified real-world facts or established knowledge bases.",
          color: "text-orange-500",
          bg: "bg-orange-500/10",
          border: "border-orange-500/20",
        };
      case "logical_gap":
        return {
          icon: <Unlink className="w-3.5 h-3.5" />,
          label: "Logical Gap",
          tooltip:
            "Inconsistencies, circular reasoning, or broken causal links within the generated text.",
          color: "text-yellow-500",
          bg: "bg-yellow-500/10",
          border: "border-yellow-500/20",
        };
      case "misinformation":
        return {
          icon: <Radio className="w-3.5 h-3.5" />,
          label: "Misinformation",
          tooltip:
            "Spreading of known false narratives, widely debunked claims, or synthetic propaganda.",
          color: "text-red-500",
          bg: "bg-red-500/10",
          border: "border-red-500/20",
        };
      case "entity_fabrication":
        return {
          icon: <Ghost className="w-3.5 h-3.5" />,
          label: "Entity Fabrication",
          tooltip:
            "Invention of non-existent people, places, organizations, or imaginary references.",
          color: "text-purple-500",
          bg: "bg-purple-500/10",
          border: "border-purple-500/20",
        };
      default:
        return {
          icon: <AlertTriangle className="w-3.5 h-3.5" />,
          label: issue.category
            ? issue.category.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
            : "Formatting issue risk",
          tooltip: "Potential formatting or parsing failure.",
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
            className={`w-6 h-6 rounded ${style.bg} flex items-center justify-center ${style.color} text-xs font-bold shrink-0 shadow-inner`}
            title={`Severity: ${actualSeverity.charAt(0).toUpperCase() + actualSeverity.slice(1)}`}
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
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${catDetails.bg} ${catDetails.border} ${catDetails.color} group relative cursor-help shrink-0`}
        >
          {catDetails.icon}
          <span className="text-[9px] font-black tracking-widest uppercase">
            {catDetails.label}
          </span>
          <InfoTooltip text={catDetails.tooltip} />
        </div>
      </div>

      {issue.excerpt && (
        <div className="pl-8">
          <p className="text-xs text-slate-400 italic leading-relaxed border-l-2 border-slate-800 pl-3">
            "{issue.excerpt}"
          </p>
        </div>
      )}
    </motion.div>
  );
};

const InfoTooltip = ({ text }: { text: string }) => (
  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
    <p className="text-[9px] leading-tight text-slate-400 font-medium">
      {text}
    </p>
    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-800" />
  </div>
);

const DNAStatCard = ({ label, value, icon, color, sub }: { label: string, value: number, icon: React.ReactNode, color: string, sub: string }) => (
  <motion.div
    whileHover={{ y: -4, backgroundColor: "rgba(255, 255, 255, 0.03)" }}
    className="p-4 bg-slate-900/40 border border-slate-800 rounded-3xl backdrop-blur-xl transition-all"
  >
    <div className="flex items-center gap-2 mb-2">
      <div className={`w-6 h-6 rounded-lg ${color.replace('text', 'bg')}/10 flex items-center justify-center ${color} border border-current/20`}>
        {icon}
      </div>
      <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest">{label}</span>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-mono font-bold text-slate-100">{value}%</span>
      <span className="text-[9px] text-slate-600 font-medium uppercase tracking-tighter">{sub}</span>
    </div>
    <div className="mt-3 w-full h-1 bg-slate-950 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className={`h-full ${color.replace('text', 'bg')}`}
      />
    </div>
  </motion.div>
);

const ForensicRadar = ({ report }: { report: VeritasReport }) => {
  const data = [
    { subject: 'Authenticity', A: 100 - report.ai_probability, fullMark: 100 },
    { subject: 'Accuracy', A: report.accuracy_score, fullMark: 100 },
    { subject: 'Citation', A: report.reference_score, fullMark: 100 },
    { subject: 'Coherence', A: report.hallucination_score, fullMark: 100 },
    { subject: 'Ethics', A: report.ethics_score, fullMark: 100 },
    { subject: 'Linguistic', A: report.linguistic_score, fullMark: 100 },
  ];

  return (
    <div className="w-full h-[300px] bg-slate-950/20 rounded-3xl border border-slate-800/50 p-4">
      <div className="flex items-center justify-between mb-2 px-2">
         <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Multi-Domain Profile</span>
         <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#1e293b" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#475569', fontSize: 9, fontWeight: '900', letterSpacing: '0.05em' }}
          />
          <Radar
            name="Score"
            dataKey="A"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

const ProbabilityBars = ({ ai_probability }: { ai_probability: number }) => {
  const riskStyle = getAiRiskStyle(ai_probability);
  const data = [
    { name: "HUMAN_SIG", value: 100 - ai_probability, color: "#10b981" },
    { name: "AI_SYNTH", value: ai_probability, color: riskStyle.barColor },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="h-48 w-full bg-slate-900/30 rounded-2xl border border-slate-800/50 p-6 mb-8 relative group overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <BarChart3 className="w-12 h-12 text-blue-500" />
      </div>
      <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-4 block opacity-60">
        Source Origin Analysis
      </label>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ left: -20, right: 40, top: 0, bottom: 0 }}
        >
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis
            dataKey="name"
            type="category"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748b",
              fontSize: 9,
              fontWeight: 900,
              fontFamily: "monospace",
            }}
            width={85}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
            contentStyle={{
              backgroundColor: "#020617",
              border: "1px solid #1e293b",
              borderRadius: "12px",
              fontSize: "10px",
            }}
            itemStyle={{ color: "#94a3b8" }}
            labelStyle={{ display: "none" }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                fillOpacity={0.6}
              />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              fill="#94a3b8"
              fontSize={9}
              fontWeight={900}
              fontFamily="monospace"
              formatter={(val: number) => `${val}%`}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const getDocumentIcon = (
  type: string,
  className: string = "w-3 h-3 text-blue-500",
) => {
  const t = type.toLowerCase();
  if (t.includes("policy") || t.includes("legal") || t.includes("draft"))
    return <Gavel className={className} />;
  if (t.includes("speech") || t.includes("address"))
    return <Mic className={className} />;
  if (t.includes("report") || t.includes("press") || t.includes("news"))
    return <Newspaper className={className} />;
  if (
    t.includes("financial") ||
    t.includes("corporate") ||
    t.includes("business")
  )
    return <Briefcase className={className} />;
  if (t.includes("government") || t.includes("official"))
    return <Building className={className} />;
  if (
    t.includes("transcript") ||
    t.includes("communication") ||
    t.includes("memo")
  )
    return <MessageSquare className={className} />;
  return <FileText className={className} />;
};

export default function App() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [report, setReport] = useState<VeritasReport | null>(null);
  const [activeTab, setActiveTab] = useState<
    "forensics" | "evidence" | "structure" | "hallucinations" | "ethics" | "linguistics" | "verdict"
  >("forensics");
  const [error, setError] = useState<{
    message: string;
    code?: string;
    type?: "system" | "network" | "validation";
  } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copying, setCopying] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("auto");
  const [pdfExtracting, setPdfExtracting] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<
    "all" | "low" | "medium" | "high"
  >("all");
  const [accuracySearch, setAccuracySearch] = useState("");
  const [referenceSearch, setReferenceSearch] = useState("");
  const [scalingSearch, setScalingSearch] = useState("");
  const [linguisticSearch, setLinguisticSearch] = useState("");
  const [hallucinationSearch, setHallucinationSearch] = useState("");
  const [hallucinationCategoryFilter, setHallucinationCategoryFilter] =
    useState<
      | "all"
      | "factual_error"
      | "logical_gap"
      | "misinformation"
      | "entity_fabrication"
    >("all");
  const [ethicsSearch, setEthicsSearch] = useState("");
  const [ethicsCategoryFilter, setEthicsCategoryFilter] = useState<
    "all" | "fairness" | "bias" | "transparency"
  >("all");
  const [linguisticCategoryFilter, setLinguisticCategoryFilter] = useState<
    "all" | "idiomatic_expression" | "cultural_context" | "structural_anomaly" | "translation_artifact"
  >("all");
  const [history, setHistory] = useState<VeritasReport[]>([]);
  const [historyLanguageFilter, setHistoryLanguageFilter] = useState("all");
  const [showHistory, setShowHistory] = useState(false);
  const [showGlossary, setShowGlossary] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [issueThresholds, setIssueThresholds] = useState(() => {
    const saved = localStorage.getItem("veritas_thresholds");
    return saved ? JSON.parse(saved) : { medium: 40, high: 75 };
  });

  useEffect(() => {
    localStorage.setItem("veritas_thresholds", JSON.stringify(issueThresholds));
  }, [issueThresholds]);
  const [compareReport, setCompareReport] = useState<VeritasReport | null>(
    null,
  );
  
  const [translatedVerdict, setTranslatedVerdict] = useState<string | null>(null);
  const [translatedActions, setTranslatedActions] = useState<string[] | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationTargetLang, setTranslationTargetLang] = useState<string>("en");

  const getSeverity = (iss: Issue): "low" | "medium" | "high" => {
    if (iss.score !== undefined) {
      if (iss.score >= issueThresholds.high) return "high";
      if (iss.score >= issueThresholds.medium) return "medium";
      return "low";
    }
    return iss.severity;
  };
  
  
  const [editingHistoryMeta, setEditingHistoryMeta] = useState(null);
  
  const saveHistoryMeta = (id, tags, notes) => {
    setHistory(prev => prev.map(h => h.id === id ? { ...h, tags, notes } : h));
    setEditingHistoryMeta(null);
  };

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
      const obj: any = {};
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
      a.download = `veritas_export_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (format === 'csv') {
      const headers = ['ID', 'Timestamp', 'Type', 'Verdict', 'Risk', 'AI Prob', 'Integrity', 'Accuracy', 'Total Issues'];
      const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n"
        + filteredData.map(e => {
          return `${e.id},${e.timestamp},${e.document_type || ''},"${(e.overall_verdict || '').replace(/"/g, '""')}",${e.risk_level || ''},${e.ai_probability || ''},${e.integrity_score || ''},${e.accuracy_score || ''},${(e.accuracy_issues?.length || 0) + (e.structural_issues?.length || 0)}`;
        }).join("\n");
        
      const encodedUri = encodeURI(csvContent);
      const a = document.createElement("a");
      a.setAttribute("href", encodedUri);
      a.setAttribute("download", `veritas_export_${Date.now()}.csv`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (format === 'pdf') {
      window.print();
    }
    setShowExportOptions(false);
  };

  const [isSharing, setIsSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState<{
    currentPage: number;
    totalPages: number;
    failedPages: number[];
    isOcr?: boolean;
  } | null>(null);
  const [pendingFile, setPendingFile] = useState<{ name: string; size: number; lastModified: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isHoveringDropZone, setIsHoveringDropZone] = useState(false);

  const handleShare = () => {
    if (!report) return;
    setIsSharing(true);
    setTimeout(() => {
      const fakeToken = Math.random().toString(36).substring(2, 10);
      navigator.clipboard.writeText(
        `${window.location.origin}/report/${fakeToken}?expires_in=24h`,
      );
      setIsSharing(false);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 3000);
    }, 1500);
  };

  // Load history on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("veritas_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history when it changes
  useEffect(() => {
    localStorage.setItem("veritas_history", JSON.stringify(history));
  }, [history]);

  const LOADING_STEPS = [
    {
      label: "Initializing forensic engine",
      sub: "Booting core analyzer v4.2...",
    },
    {
      label: "Vaulting document stream",
      sub: "Preparing secure encrypted payload...",
    },
    {
      label: "Lexical pattern scan",
      sub: "Analyzing linguistic register and density...",
    },
    {
      label: "Structural integrity check",
      sub: "Verifying document headers and metadata...",
    },
    {
      label: "Synthetic signal detection",
      sub: "Scanning for AI-generation fingerprints...",
    },
    {
      label: "Ethical bias audit",
      sub: "Evaluating fairness, transparency, and inclusion...",
    },
    {
      label: "Finalizing forensic verdict",
      sub: "Generating strategic advisory protocol...",
    },
  ];

  // --- HELPERS ---
  const performAiOcr = async (file: File) => {
    try {
      setPdfExtracting(true);
      setError(null);
      
      const arrayBuffer = await file.arrayBuffer();
      const PDFJS_VERSION = "5.7.284";
      const pdf = await pdfjs.getDocument({ 
        data: arrayBuffer,
        cMapUrl: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/cmaps/`,
        cMapPacked: true,
        standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/standard_fonts/`,
      }).promise;

      let fullOcrText = "";
      const maxPages = Math.min(pdf.numPages, 10);

      for (let i = 1; i <= maxPages; i++) {
        setExtractionProgress({
          currentPage: i,
          totalPages: maxPages,
          failedPages: [],
          isOcr: true,
        });

        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) continue;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport, canvas }).promise;
        const base64Data = canvas.toDataURL("image/png").split(",")[1];

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const result = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: "image/png",
                  data: base64Data,
                },
              },
              {
                text: "Extract all text from this page accurately. Maintain the structure and information integrity. Return only the extracted text.",
              },
            ],
          },
        });

        fullOcrText += (result.text || "") + "\n\n";
      }

      const cleanText = fullOcrText.trim();
      if (cleanText.length < 50) {
        throw new Error("AI OCR failed to extract sufficient text. The document might be unreadable or too complex.");
      }

      setText(cleanText);
      setValidationError(validateInput(cleanText));
      
      setError({
        message: `Forensic AI OCR Success: Deep scan completed on ${maxPages} pages. Document text layer reconstructed.`,
        type: "success",
        code: "OCR_SUCCESS",
      } as any);

    } catch (err: any) {
      console.error("AI OCR Error:", err);
      setError({
        message: err.message || "AI OCR failed. Please try a different document format.",
        type: "validation",
        code: "OCR_ERROR",
      });
    } finally {
      setPdfExtracting(false);
      setExtractionProgress(null);
    }
  };

  const extractTextFromPDF = async (file: File) => {
    try {
      setPdfExtracting(true);
      setError(null);
      setExtractionProgress(null);

      const arrayBuffer = await file.arrayBuffer();
      const PDFJS_VERSION = "5.7.284";
      const pdf = await pdfjs.getDocument({ 
        data: arrayBuffer,
        cMapUrl: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/cmaps/`,
        cMapPacked: true,
        standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/standard_fonts/`,
      }).promise;
      let fullText = "";
      const failedPagesDetails: { page: number; reason: string }[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        setExtractionProgress({
          currentPage: i,
          totalPages: pdf.numPages,
          failedPages: failedPagesDetails.map((f) => f.page),
        });

        try {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items
            .map((item: any) => item.str)
            .join(" ");

          if (!pageText.trim()) {
            failedPagesDetails.push({
              page: i,
              reason: "Scanned Image / No Readble Text",
            });
          }
          fullText += pageText + "\n";
        } catch (pageErr: any) {
          console.warn(`Failed to extract text from page ${i}`, pageErr);
          const errMsg = pageErr?.message?.toLowerCase() || "";
          let reason = "Corrupt Page Data";
          if (errMsg.includes("font")) reason = "Unsupported Font";
          else if (errMsg.includes("decrypt") || errMsg.includes("password"))
            reason = "Encrypted Page";

          failedPagesDetails.push({ page: i, reason });
        }
      }

      setExtractionProgress({
        currentPage: pdf.numPages,
        totalPages: pdf.numPages,
        failedPages: failedPagesDetails.map((f) => f.page),
      });

      const cleanText = fullText.trim();
      
      // FALLBACK TO AI OCR IF TEXT IS TOO SHORT OR PAGES FAILED REPEATEDLY
      if (cleanText.length < 100 || (failedPagesDetails.length > 0 && cleanText.length < 500)) {
        console.log("Entering AI OCR automation loop...");
        return performAiOcr(file);
      }

      setText(cleanText);
      setValidationError(validateInput(cleanText));

      if (failedPagesDetails.length > 0) {
        const topFails = failedPagesDetails
          .slice(0, 3)
          .map((f) => `Pg ${f.page}: ${f.reason}`)
          .join(" | ");
        const hasMore =
          failedPagesDetails.length > 3
            ? ` (+${failedPagesDetails.length - 3} more)`
            : "";
        setError({
          message: `Partial Extraction Warning: Failed on ${failedPagesDetails.length} pages [${topFails}${hasMore}]. Automated forensic OCR can be triggered for better results if needed.`,
          type: "validation",
          code: "PDF_PARTIAL_PARSE",
        });
      }
    } catch (err: any) {
      console.error("PDF Extraction Error:", err);
      setError({
        message:
          err.message ||
          "Failed to extract text from PDF. Ensure it's not a scanned image/encrypted.",
        type: "validation",
        code: "PDF_PARSE_ERROR",
      });
    } finally {
      setPdfExtracting(false);
      setTimeout(() => setExtractionProgress(null), 3000); // clear progress after 3 sec
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent) => {
    let file: File | undefined;
    
    if ('files' in e.target && e.target.files?.[0]) {
      file = e.target.files[0];
    } else if ('dataTransfer' in e && e.dataTransfer.files?.[0]) {
      file = e.dataTransfer.files[0];
    }

    if (file) {
      if (file.type !== "application/pdf") {
        setError({
          message: "Unsupported file type. Please upload a PDF document.",
          type: "validation",
          code: "INVALID_FILE_TYPE",
        });
        return;
      }
      setPendingFile({
        name: file.name,
        size: file.size,
        lastModified: file.lastModified
      });
      extractTextFromPDF(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHoveringDropZone(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHoveringDropZone(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHoveringDropZone(false);
    handleFileUpload(e);
  };
  const handleSystemError = (err: any) => {
    console.error("Forensic analysis failure:", err);

    if (err.message?.includes("fetch") || err.message?.includes("Network")) {
      setError({
        message:
          "Network intercept detected. The connection to the forensic engine was lost. Please verify your uplink.",
        type: "network",
        code: "NET_LINK_FAILURE",
      });
    } else if (err.message?.includes("quota") || err.message?.includes("429")) {
      setError({
        message:
          "High-priority analysis vault is currently at capacity. Forensic processing quota exceeded for this session.",
        type: "system",
        code: "SYS_CAPACITY_LIMIT",
      });
    } else if (
      err.message?.includes("safety") ||
      err.message?.includes("finishReason") ||
      err.message?.includes("restricted")
    ) {
      setError({
        message:
          "Policy violation: Document content flagged by safety protocols. Secure analysis could not be completed.",
        type: "validation",
        code: "SEC_SAFETY_VIOLATION",
      });
    } else if (err instanceof SyntaxError) {
      setError({
        message:
          "Data corruption detected in forensic stream. The analysis payload was malformed during extraction.",
        type: "system",
        code: "EXT_PAYLOAD_CORRUPT",
      });
    } else {
      setError({
        message:
          err.message ||
          "An unhandled cryptographic error occurred during document vaulting.",
        type: "system",
        code: "UNK_FORENSIC_FAULT",
      });
    }
  };

  const validateInput = (val: string) => {
    if (val.length === 0) return null;

    // Length constraints
    if (val.length < 50)
      return "DOCUMENT_FRAGMENT_DETECTED: Analysis requires at least 50 characters for lexical stability.";
    if (val.length > 50000)
      return "PAYLOAD_OVERFLOW: Document exceeds the 50,000 character maximum processing threshold.";

    // Check for suspicious script tags or potential injection attempts
    const harmfulTags =
      /<(script|iframe|object|embed|applet|meta|link|style)\b[^>]*>([\s\S]*?)<\/\1>|<(script|iframe|object|embed|applet|meta|link|style)\b[^>]*\/?>/gim;
    if (harmfulTags.test(val))
      return "SECURITY_THREAT_DETECTED: Malicious script or markup tags identified in stream.";

    // Check for extreme non-alphanumeric density (potential gibberish or obfuscation)
    const alphanum = val.replace(/[^a-zA-Z0-9]/g, "").length;
    if (val.length > 100 && alphanum / val.length < 0.15) {
      return "INTEGRITY_COMPROMISED: Extreme symbolic density detected (Possible obfuscation or low-entropy noise).";
    }

    // Check for suspicious repeating characters (e.g. "aaaaa...")
    const repeatingChars = /(.)\1{25,}/;
    if (repeatingChars.test(val))
      return "PATTERN_ANOMALY: High-frequency character repetition detected (Possible bypass attempt).";

    // Check for invisible characters or high density of zero-width spaces/obfuscation
    // Expanded range to include more zero-width and control characters
    const obfuscationChars =
      /[\u200B-\u200F\u202A-\u202E\uFEFF\u00A0\u2011\u202F\u205F\u3000\u0000-\u0008\u000B\u000C\u000E-\u001F]/;
    if (obfuscationChars.test(val))
      return "SECURITY_THREAT_DETECTED: Hidden control or zero-width characters detected (Obfuscation Attempt).";

    // Check for excessive whitespace padding (potential scanning bypass attempt)
    const excessiveWhitespace = /(\s{30,})/;
    if (excessiveWhitespace.test(val))
      return "INTEGRITY_WARNING: Excessive consecutive whitespace sequences detected (Possible structural evasion).";

    return null;
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setText(newVal);
    setValidationError(validateInput(newVal));
  };

  const runAnalysis = async () => {
    const errorMsg = validateInput(text);
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }

    setLoading(true);
    setLoadingStep(0);
    setReport(null);
    setError(null);
    setTranslatedVerdict(null);
    setTranslatedActions(null);

    try {
      // Simulate progress steps
      const progressTimer = setInterval(() => {
        setLoadingStep((prev) =>
          prev < LOADING_STEPS.length - 1 ? prev + 1 : prev,
        );
      }, 800);

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        config: {
          responseMimeType: "application/json",
          systemInstruction: SYSTEM_PROMPT,
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `ANALYZE THE FOLLOWING DOCUMENT FOR COMPLIANCE AND INTEGRITY METRICS. 
 PRIMARY_CONTEXT_LANGUAGE: ${selectedLanguage === "auto" ? "AUTO-DETECT" : selectedLanguage.toUpperCase()}
 DOCUMENT_CONTENT:
 ${text}`,
              },
            ],
          },
        ],
      });

      clearInterval(progressTimer);
      setLoadingStep(LOADING_STEPS.length - 1);

      // Artificial delay for UX "completion"
      await new Promise((r) => setTimeout(r, 600));

      const data = JSON.parse(result.text || "{}") as VeritasReport;

      // Add metadata for history
      const reportWithMeta: VeritasReport = {
        ...data,
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toISOString(),
      };

      setReport(reportWithMeta);
      setHistory((prev) => [reportWithMeta, ...prev.slice(0, 19)]); // Keep last 20
    } catch (err: any) {
      handleSystemError(err);
    } finally {
      setLoading(false);
    }
  };

  const AnalysisLoader = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-[40px]"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[100px]" />
        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-emerald-600/5 rounded-full blur-[80px]" />
      </div>
      
      <div className="relative w-80 h-80 flex items-center justify-center">
        {/* Outer Rings */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border border-blue-500/10 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 border border-emerald-500/5 rounded-full border-dashed"
        />
        
        {/* Scanning Line */}
        <motion.div
           animate={{ top: ["0%", "100%", "0%"] }}
           transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
           className="absolute left-0 right-0 h-[1px] bg-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.3)] z-10"
        />

        <div className="flex flex-col items-center gap-4 relative z-20">
          <div className="relative">
            <RefreshCw className="w-16 h-16 text-blue-600 animate-spin-slow opacity-20" />
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <ShieldCheck className="w-10 h-10 text-blue-600 drop-shadow-[0_0_10px_rgba(37,99,235,0.2)]" />
              </motion.div>
            </div>
          </div>

              <div className="text-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={loadingStep}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="flex flex-col items-center"
                  >
                    <p className="text-xs font-black text-blue-400 uppercase tracking-[0.4em] mb-1">
                      {LOADING_STEPS[loadingStep].label}
                    </p>
                    <p className="text-[9px] font-mono text-slate-500/80 uppercase">
                      {LOADING_STEPS[loadingStep].sub}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

          <div className="flex gap-2 items-center mt-2">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scaleY: [1, 1.5, 1],
                  opacity: [0.3, 1, 0.3],
                  backgroundColor: i < loadingStep + 1 ? "#3b82f6" : "#1e293b",
                }}
                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                className="w-1 h-3 rounded-full"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Global Progress Bar */}
      <div className="mt-12 w-full max-w-md px-10">
        <div className="flex justify-between items-center mb-2 px-1">
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            Global_Session_Extraction
          </span>
          <span className="text-[9px] font-mono text-blue-500 font-black">
            {Math.round(((loadingStep + 1) / LOADING_STEPS.length) * 100)}%
          </span>
        </div>
        <div className="h-[2px] w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%`,
            }}
            transition={{ type: "spring", stiffness: 50, damping: 20 }}
            className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
          />
        </div>

        <div className="mt-12 grid grid-cols-3 gap-6 w-full opacity-50">
          {["AUTH_CRYPTO", "STREAM_BUFFER", "SIG_VAULT"].map((label, i) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <div className="text-[7px] font-black text-slate-600 uppercase tracking-[0.2em]">
                {label}
              </div>
              <div className="w-full h-[1px] bg-slate-900 rounded-full overflow-hidden">
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.3,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="h-full w-1/2 bg-gradient-to-r from-transparent via-slate-700 to-transparent"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const handleTranslate = async () => {
    if (!report || !translationTargetLang) return;
    setIsTranslating(true);
    setTranslatedVerdict(null);
    setTranslatedActions(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const targetLangLabel = LANGUAGES.find(l => l.code === translationTargetLang)?.label || translationTargetLang;

      const prompt = `Translate the following text to ${targetLangLabel}. Return ONLY a strict JSON object (no markdown, no preamble) with keys 'verdict' (string) and 'actions' (array of strings).
Text to translate:
OVERALL VERDICT: ${report.overall_verdict}
RECOMMENDED ACTIONS:
${report.recommended_actions.map(a => "- " + a).join('\n')}
`;
      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        config: {
          responseMimeType: "application/json",
        },
        contents: prompt
      });
      
      const parsed = JSON.parse(result.text || "{}");
      setTranslatedVerdict(parsed.verdict);
      setTranslatedActions(parsed.actions);
    } catch (e) {
      console.error("Translation Failed", e);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopyReport = async () => {
    if (!report) return;
    try {
      setCopying(true);
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setTimeout(() => setCopying(false), 2000);
    } catch (err) {
      console.error("Failed to copy report:", err);
      setCopying(false);
    }
  };

  const getRiskColor = (level: string) => {
    if (level === "Low") return "text-emerald-400";
    if (level === "Moderate") return "text-amber-400";
    if (level === "High") return "text-rose-400";
    return "text-rose-600 font-black";
  };

  return (
    <div className="h-screen bg-slate-950 text-slate-200 font-sans flex flex-col overflow-hidden relative">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden grid-overlay z-0" />
      <div className="scanline" />

      {/* Error Notifications */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 50, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[100] w-full max-w-lg px-6"
          >
            <div
              className={`p-5 rounded-2xl border backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex gap-5 items-start relative overflow-hidden ${
                error.type === "network"
                  ? "bg-amber-500/10 border-amber-500/30"
                  : error.type === "validation"
                    ? "bg-orange-500/10 border-orange-500/30"
                    : "bg-rose-500/10 border-rose-500/30"
              }`}
            >
              <div
                className="absolute top-0 left-0 w-1 h-full bg-current opacity-50"
                style={{
                  color:
                    error.type === "network"
                      ? "#f59e0b"
                      : error.type === "validation"
                        ? "#f97316"
                        : "#f43f5e",
                }}
              />

              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${
                  error.type === "network"
                    ? "bg-amber-500/20 text-amber-500"
                    : error.type === "validation"
                      ? "bg-orange-500/20 text-orange-500"
                      : "bg-rose-500/20 text-rose-500"
                }`}
              >
                {error.type === "network" ? (
                  <WifiOff className="w-6 h-6" />
                ) : (
                  <ShieldAlert className="w-6 h-6" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-300">
                    {error.code || "UNKNOWN_ERROR"}
                  </h4>
                  <button
                    onClick={() => setError(null)}
                    className="text-slate-500 hover:text-white transition-all p-1 hover:bg-white/5 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm font-medium text-slate-200 leading-relaxed mb-4">
                  {error.message}
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setError(null)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-all border border-white/5"
                  >
                    Dismiss
                  </button>
                  {(error.type === "network" ||
                    error.code === "SYS_CAPACITY_LIMIT") && (
                    <button
                      onClick={() => {
                        setError(null);
                        runAnalysis();
                      }}
                      className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 rounded-lg text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-blue-300 transition-all border border-blue-500/20"
                    >
                      Retry Analysis
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-xl"
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <History className="w-5 h-5 text-blue-500" />
                  <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">
                    Forensic Archives
                  </h2>
                </div>
                <div className="flex items-center gap-4">
                  <select
                    value={historyLanguageFilter}
                    onChange={(e) => setHistoryLanguageFilter(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-slate-950 border border-slate-800 text-[10px] font-black tracking-widest text-slate-300 rounded px-3 py-1.5 focus:outline-none focus:border-blue-500/50 uppercase cursor-pointer"
                  >
                    <option value="all">ALL LANGUAGES</option>
                    {Array.from(new Set(history.map(h => h.detected_language))).filter(Boolean).map((lang: any) => (
                      <option key={lang} value={lang}>{LANGUAGES.find(l => l.code === lang)?.label || lang.toUpperCase()}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="py-20 text-center">
                    <History className="w-12 h-12 text-slate-800 mx-auto mb-4 opacity-20" />
                    <p className="text-[10px] text-slate-600 font-black tracking-widest uppercase">
                      No forensic archives found in local storage.
                    </p>
                  </div>
                ) : history.filter(h => historyLanguageFilter === "all" || h.detected_language === historyLanguageFilter).length === 0 ? (
                  <div className="py-20 text-center">
                    <History className="w-12 h-12 text-slate-800 mx-auto mb-4 opacity-20" />
                    <p className="text-[10px] text-slate-600 font-black tracking-widest uppercase">
                      No archives match this selected language.
                    </p>
                  </div>
                ) : (
                  history.filter(h => historyLanguageFilter === "all" || h.detected_language === historyLanguageFilter).map((h) => (
                    <motion.div
                      key={h.id}
                      whileHover={{
                        x: 4,
                        backgroundColor: "rgba(255,255,255,0.03)",
                      }}
                      className="w-full p-4 rounded-2xl border border-slate-800 hover:border-blue-500/30 flex items-center justify-between transition-all group cursor-pointer"
                      onClick={() => {
                        setReport(h);
                        setShowHistory(false);
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-[10px] ${
                            h.risk_level === "Low"
                              ? "bg-emerald-500/10 text-emerald-500"
                              : h.risk_level === "Moderate"
                                ? "bg-amber-500/10 text-amber-500"
                                : "bg-rose-500/10 text-rose-500"
                          }`}
                        >
                          {h.risk_level[0]}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-black text-slate-200 uppercase tracking-widest group-hover:text-blue-400 transition-colors flex items-center gap-2">
                            {getDocumentIcon(
                              h.document_type || "",
                              "w-3 h-3 text-slate-500 group-hover:text-blue-400 transition-colors",
                            )}
                            {h.document_type || "Unclassified Document"}
                            {report?.id === h.id && (
                              <span className="text-[8px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded uppercase">
                                CURRENT
                              </span>
                            )}
                          </p>
                          
                          <p className="text-[9px] text-slate-600 font-mono mt-1">
                            {new Date(h.timestamp).toLocaleString()} •{" "}
                            {h.detected_language.toUpperCase()}
                          </p>
                          {h.tags && h.tags.length > 0 && (
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {h.tags.map(t => <span className="bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded shadow-sm">{t}</span>)}
                            </div>
                          )}

                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                          <span
                            className={`text-[10px] font-black tracking-tighter ${getRiskColor(h.risk_level)}`}
                          >
                            {h.risk_level.toUpperCase()}
                          </span>
                          <span className="text-[9px] font-mono text-slate-700 mt-1">
                            SIG: {100 - h.ai_probability}%
                          </span>
                        </div>
                        {report && report.id !== h.id && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingHistoryMeta(h);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-purple-500/20 text-[9px] font-black uppercase text-slate-400 hover:text-purple-500 transition-all border border-slate-700 hover:border-purple-500/30"
                            >
                              Meta
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setCompareReport(h);
                                setShowHistory(false);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-emerald-500/20 text-[9px] font-black uppercase text-slate-400 hover:text-emerald-500 transition-all border border-slate-700 hover:border-emerald-500/30"
                            >
                              Compare
                            </button>
                          </div>
                        )}
                        <ArrowRight className="w-4 h-4 text-slate-700 group-hover:text-blue-500 transition-colors" />
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-between items-center">
                <p className="text-[9px] text-slate-600 font-mono italic">
                  Archived forensic session logs are stored locally.
                </p>
                {history.length > 0 && (
                  <button
                    onClick={() => {
                      if (
                        confirm("Permanently purge all archived forensic logs?")
                      ) {
                        setHistory([]);
                      }
                    }}
                    className="text-[9px] font-black text-rose-500/50 hover:text-rose-500 uppercase tracking-widest transition-colors"
                  >
                    Purge Archives
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compare Modal */}
      <AnimatePresence>
        {compareReport && report && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xl"
            onClick={() => setCompareReport(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="w-full max-w-6xl max-h-[90vh] flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-5 h-5 text-emerald-500" />
                  <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">
                    Forensic Comparison
                  </h2>
                </div>
                <button
                  onClick={() => setCompareReport(null)}
                  className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                  {/* Current Report */}
                  <div className="flex flex-col gap-6">
                    <div>
                      <div className="inline-block px-2 py-1 bg-blue-500/20 text-blue-400 text-[10px] uppercase font-black tracking-widest rounded mb-3 border border-blue-500/30">
                        CURRENT REPORT
                      </div>
                      <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
                        {getDocumentIcon(report.document_type || "", "w-5 h-5")}
                        {report.document_type || "Unclassified"}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-1">
                        {new Date(report.timestamp).toLocaleString()}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80">
                        <p className="text-[10px] text-slate-500 tracking-widest font-black uppercase mb-1">
                          Risk Level
                        </p>
                        <p
                          className={`text-xl font-black tracking-tighter uppercase ${getRiskColor(report.risk_level)}`}
                        >
                          {report.risk_level}
                        </p>
                      </div>
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80">
                        <p className="text-[10px] text-slate-500 tracking-widest font-black uppercase mb-1">
                          AI Verdict
                        </p>
                        <p className={`text-xl font-mono font-bold text-shadow-sm ${getAiRiskStyle(report.ai_probability).iconColor}`}>
                          {report.ai_verdict_label || (
                            report.ai_probability > 60
                              ? "CRITICAL"
                              : report.ai_probability > 30
                                ? "CAUTION"
                                : "NOMINAL"
                          )}
                        </p>
                      </div>
                    </div>

                    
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
                           <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.linguistic_nuances?.length || 0} DETECTED</span>
                            {(report.linguistic_nuances?.length || 0) !== (compareReport.linguistic_nuances?.length || 0) && (
                              <span className={`text-[9px] font-mono ${(compareReport.linguistic_nuances?.length || 0) < (report.linguistic_nuances?.length || 0) ? 'text-emerald-500' : 'text-rose-500'}`}>
                                ({(compareReport.linguistic_nuances?.length || 0) > (report.linguistic_nuances?.length || 0) ? '+' : ''}{(compareReport.linguistic_nuances?.length || 0) - (report.linguistic_nuances?.length || 0)})
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[9px] uppercase font-bold tracking-wider">
                          <span className="text-slate-400">STRUCTURAL</span>
                           <div className="flex items-center gap-2">
                            <span className="text-slate-400">{compareReport.structural_issues?.length || 0} DETECTED</span>
                            {(report.structural_issues?.length || 0) !== (compareReport.structural_issues?.length || 0) && (
                              <span className={`text-[9px] font-mono ${(compareReport.structural_issues?.length || 0) < (report.structural_issues?.length || 0) ? 'text-emerald-500' : 'text-rose-500'}`}>
                                ({(compareReport.structural_issues?.length || 0) > (report.structural_issues?.length || 0) ? '+' : ''}{(compareReport.structural_issues?.length || 0) - (report.structural_issues?.length || 0)})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-6 border-t border-slate-800">


                      <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4">
                        Overall Verdict
                      </p>
                      <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 italic text-sm leading-relaxed text-slate-400">
                        "{translatedVerdict || report.overall_verdict}"
                      </div>
                    </div>
                  </div>

                  {/* Compared Report */}
                  <div className="flex flex-col gap-6 pt-8 md:pt-0 md:pl-8">
                    <div>
                      <div className="inline-block px-2 py-1 bg-slate-800 text-slate-400 text-[10px] uppercase font-black tracking-widest rounded mb-3 border border-slate-700">
                        COMPARED REPORT
                      </div>
                      <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2">
                        {getDocumentIcon(
                          compareReport.document_type || "",
                          "w-5 h-5",
                        )}
                        {compareReport.document_type || "Unclassified"}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono mt-1">
                        {new Date(compareReport.timestamp).toLocaleString()}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 relative overflow-hidden group">
                        <p className="text-[10px] text-slate-500 tracking-widest font-black uppercase mb-1">
                          Risk Level
                        </p>
                        <div className="flex items-center gap-3">
                          <p
                            className={`text-xl font-black tracking-tighter uppercase ${getRiskColor(compareReport.risk_level)}`}
                          >
                            {compareReport.risk_level}
                          </p>
                          {report.risk_level !== compareReport.risk_level && (
                            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              DIFF
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 relative">
                        <p className="text-[10px] text-slate-500 tracking-widest font-black uppercase mb-1">
                          AI Verdict
                        </p>
                        <div className="flex items-center gap-3">
                          <p className={`text-xl font-mono font-bold text-shadow-sm ${getAiRiskStyle(compareReport.ai_probability).iconColor}`}>
                            {compareReport.ai_verdict_label || (
                              compareReport.ai_probability > 60
                                ? "CRITICAL"
                                : compareReport.ai_probability > 30
                                  ? "CAUTION"
                                  : "NOMINAL"
                            )}
                          </p>
                          {report.ai_probability !==
                            compareReport.ai_probability && (
                            <span
                              className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-0.5 ${compareReport.ai_probability < report.ai_probability ? "bg-emerald-500/20 text-emerald-500" : "bg-rose-500/20 text-rose-500"}`}
                            >
                              {compareReport.ai_probability <
                              report.ai_probability
                                ? "BETTER"
                                : "WORSE"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest">
                        <span className="text-blue-500">INTEGRITY SCORE</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono text-sm">{compareReport.integrity_score}%</span>
                          {report.integrity_score !== compareReport.integrity_score && (
                            <span className={`text-[10px] font-mono ${compareReport.integrity_score > report.integrity_score ? "text-emerald-500" : "text-rose-500"}`}>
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
                            <span className={`text-[10px] font-mono ${compareReport.accuracy_score > report.accuracy_score ? "text-emerald-500" : "text-rose-500"}`}>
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
                            <span className={`text-[10px] font-mono ${compareReport.reference_score > report.reference_score ? "text-emerald-500" : "text-rose-500"}`}>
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
                            <span className={`text-[10px] font-mono ${compareReport.hallucination_score > report.hallucination_score ? "text-emerald-500" : "text-rose-500"}`}>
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
                            <span className={`text-[10px] font-mono ${compareReport.ethics_score > report.ethics_score ? "text-emerald-500" : "text-rose-500"}`}>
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
                            <span className={`text-[10px] font-mono ${compareReport.linguistic_score > report.linguistic_score ? "text-emerald-500" : "text-rose-500"}`}>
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
                              <span className={`text-[9px] font-mono ${compareReport.accuracy_issues.length < report.accuracy_issues.length ? 'text-emerald-500' : 'text-rose-500'}`}>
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
                              <span className={`text-[9px] font-mono ${compareReport.reference_issues.length < report.reference_issues.length ? 'text-emerald-500' : 'text-rose-500'}`}>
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
                              <span className={`text-[9px] font-mono ${compareReport.hallucinations.length < report.hallucinations.length ? 'text-emerald-500' : 'text-rose-500'}`}>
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
                              <span className={`text-[9px] font-mono ${compareReport.ethics_issues.length < report.ethics_issues.length ? 'text-emerald-500' : 'text-rose-500'}`}>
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
                              <span className={`text-[9px] font-mono ${(compareReport.linguistic_nuances?.length || 0) < (report.linguistic_nuances?.length || 0) ? 'text-emerald-500' : 'text-rose-500'}`}>
                                ({(compareReport.linguistic_nuances?.length || 0) > (report.linguistic_nuances?.length || 0) ? '+' : ''}{(compareReport.linguistic_nuances?.length || 0) - (report.linguistic_nuances?.length || 0)})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-6 border-t border-slate-800">
                      <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4">
                        Overall Verdict
                      </p>
                      <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 italic text-sm leading-relaxed text-slate-400">
                        "{compareReport.overall_verdict}"
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      
          
          
          {/* Edit History Meta Modal */}
          <AnimatePresence>
            {editingHistoryMeta && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[130] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl"
                onClick={() => setEditingHistoryMeta(null)}
              >
                <div
                  className="w-full max-w-sm flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.9)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                    <div className="flex items-center gap-3">
                      <Tag className="w-5 h-5 text-purple-500" />
                      <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Edit Meta</h2>
                    </div>
                    <button onClick={() => setEditingHistoryMeta(null)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form className="p-6 space-y-6" onSubmit={e => {
                    e.preventDefault();
                    saveHistoryMeta(editingHistoryMeta.id, e.target.tags.value.split(',').map(s=>s.trim()).filter(Boolean), e.target.notes.value);
                  }}>
                    <div className="space-y-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Tags (comma separated)</label>
                        <input name="tags" defaultValue={(editingHistoryMeta.tags || []).join(', ')} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-purple-500/50" placeholder="e.g. reviewed, false-positive" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 tracking-widest uppercase">Notes</label>
                        <textarea name="notes" defaultValue={editingHistoryMeta.notes || ''} className="w-full h-24 bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:outline-none focus:border-purple-500/50 resize-none" placeholder="Add forensic auditor notes here..."></textarea>
                      </div>
                    </div>
                    <button type="submit" className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black rounded shadow-lg shadow-purple-500/20 active:scale-95 transition-all text-[10px] uppercase tracking-widest">
                      Save Meta
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Export Modal */}
          <AnimatePresence>
            {showExportOptions && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl"
                onClick={() => setShowExportOptions(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 30 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 30 }}
                  className="w-full max-w-sm flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.9)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                    <div className="flex items-center gap-3">
                      <Download className="w-5 h-5 text-emerald-500" />
                      <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">Export Options</h2>
                    </div>
                    <button onClick={() => setShowExportOptions(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black tracking-widest text-slate-400 uppercase mb-3">Include Fields:</h3>
                      <label className="flex items-center gap-3 group cursor-pointer text-slate-300 hover:text-white">
                        <input type="checkbox" checked={exportFields.verdict} onChange={e => setExportFields(p => ({...p, verdict: e.target.checked}))} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0" />
                        <span className="text-sm font-bold">Overall Verdict & Risk</span>
                      </label>
                      <label className="flex items-center gap-3 group cursor-pointer text-slate-300 hover:text-white">
                        <input type="checkbox" checked={exportFields.metrics} onChange={e => setExportFields(p => ({...p, metrics: e.target.checked}))} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0" />
                        <span className="text-sm font-bold">Metrics & Scores</span>
                      </label>
                      <label className="flex items-center gap-3 group cursor-pointer text-slate-300 hover:text-white">
                        <input type="checkbox" checked={exportFields.issues} onChange={e => setExportFields(p => ({...p, issues: e.target.checked}))} className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-0" />
                        <span className="text-sm font-bold">Detected Issues</span>
                      </label>
                      <label className="flex items-center gap-3 group cursor-pointer text-blue-400 hover:text-blue-300 mt-4 border-t border-slate-800 pt-4">
                        <input type="checkbox" checked={exportFields.history} onChange={e => setExportFields(p => ({...p, history: e.target.checked}))} className="w-4 h-4 rounded border-blue-500/50 bg-blue-500/10 text-blue-500 focus:ring-blue-500/50" />
                        <span className="text-sm font-black tracking-wide uppercase">Export Entire History</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800">
                      <button onClick={() => exportToFile('json')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors border border-slate-700 hover:border-slate-500">
                        <FileJson className="w-6 h-6 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">JSON</span>
                      </button>
                      <button onClick={() => exportToFile('csv')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors border border-slate-700 hover:border-slate-500">
                        <FileText className="w-6 h-6 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">CSV</span>
                      </button>
                      <button onClick={() => exportToFile('pdf')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors border border-slate-700 hover:border-slate-500">
                        <FileText className="w-6 h-6 mb-2 text-rose-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">PDF</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Settings Modal */}
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl"
                onClick={() => setShowSettings(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 30 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 30 }}
                  className="w-full max-w-lg flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.9)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                    <div className="flex items-center gap-3">
                      <Settings className="w-5 h-5 text-blue-500" />
                      <h2 className="text-sm font-black uppercase tracking-[0.2em] text-white">System Settings</h2>
                    </div>
                    <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Detection Sensitivity</h3>
                        <button 
                          onClick={() => setIssueThresholds({ medium: 40, high: 75 })}
                          className="text-[9px] font-bold text-blue-500 hover:text-blue-400 uppercase tracking-tighter"
                        >
                          Reset Defaults
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">Adjust the forensic engine's classification boundaries for semantic and structural anomalies.</p>
                      
                      <div className="bg-slate-950 p-6 rounded-[1.5rem] border border-slate-800/80 space-y-8">
                        <div className="relative pt-1">
                          <div className="flex mb-4 items-center justify-between">
                            <div>
                              <span className="text-[9px] font-black py-1 px-2 uppercase rounded-full text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 tracking-widest">
                                Zone Alpha (Low)
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[9px] font-mono text-slate-500">0 - {issueThresholds.medium - 1}</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-6">
                             <div className="space-y-3">
                               <div className="flex justify-between items-center px-1">
                                 <label className="text-[10px] font-black text-amber-500 tracking-[0.1em] uppercase">Medium Boundary: {issueThresholds.medium}%</label>
                               </div>
                               <input 
                                 type="range" 
                                 min="5" max="60" 
                                 value={issueThresholds.medium} 
                                 onChange={(e) => setIssueThresholds(prev => ({...prev, medium: Math.min(Number(e.target.value), prev.high - 10)}))}
                                 className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                               />
                             </div>

                             <div className="space-y-3">
                               <div className="flex justify-between items-center px-1">
                                 <label className="text-[10px] font-black text-rose-500 tracking-[0.1em] uppercase">High Boundary: {issueThresholds.high}%</label>
                               </div>
                               <input 
                                 type="range" 
                                 min="65" max="95" 
                                 value={issueThresholds.high} 
                                 onChange={(e) => setIssueThresholds(prev => ({...prev, high: Math.max(Number(e.target.value), prev.medium + 10)}))}
                                 className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                               />
                             </div>
                          </div>

                          <div className="mt-8 pt-6 border-t border-white/5">
                             <div className="flex justify-between mb-2">
                               <span className="text-[8px] font-mono text-slate-600">DISTRIBUTION_SPECTRUM</span>
                               <span className="text-[8px] font-mono text-slate-600">V4.2_ENGINE</span>
                             </div>
                             <div className="h-3 w-full bg-slate-900 rounded-full flex overflow-hidden border border-slate-800 p-[1px]">
                                <div style={{ width: `${issueThresholds.medium}%` }} className="bg-emerald-500/20 h-full rounded-l-full" />
                                <div style={{ width: `${issueThresholds.high - issueThresholds.medium}%` }} className="bg-amber-500/20 h-full border-x border-white/5" />
                                <div style={{ width: `${100 - issueThresholds.high}%` }} className="bg-rose-500/20 h-full rounded-r-full" />
                             </div>
                             <div className="flex justify-between mt-2 px-1">
                                <span className="text-[7px] font-black text-emerald-600 tracking-tighter">SECURE</span>
                                <span className="text-[7px] font-black text-amber-600 tracking-tighter">ATTENTION</span>
                                <span className="text-[7px] font-black text-rose-600 tracking-tighter">CRITICAL</span>
                             </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Glossary Modal */}
      <AnimatePresence>
        {showGlossary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl"
            onClick={() => setShowGlossary(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              className="w-full max-w-4xl max-h-[85vh] flex flex-col bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center border border-amber-500/20">
                    <BookOpen className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black uppercase tracking-[0.2em] text-white">
                      Integrity Standards
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-1">
                      VERITAS Protocol v4.2 Classification Matrix
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowGlossary(false)}
                  className="p-3 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-all border border-transparent hover:border-slate-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="grid grid-cols-1 gap-12">
                  {/* Risk Levels Table */}
                  <section>
                    <div className="flex items-center gap-3 mb-8">
                      <ShieldAlert className="w-5 h-5 text-blue-500" />
                      <h3 className="text-sm font-black uppercase tracking-widest text-slate-300">
                        Risk Level Attribution Criteria
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {[
                        {
                          level: "Low",
                          color: "text-emerald-500",
                          bg: "bg-emerald-500/5",
                          border: "border-emerald-500/20",
                          criteria: [
                            { label: "AI Prob.", val: "< 20%" },
                            { label: "Format Fails", val: "< 5%" },
                            { label: "Red Flags", val: "None" },
                            { label: "Exp. Gaps", val: "None" },
                          ],
                        },
                        {
                          level: "Moderate",
                          color: "text-blue-500",
                          bg: "bg-blue-500/5",
                          border: "border-blue-500/20",
                          criteria: [
                            { label: "AI Prob.", val: "20-50%" },
                            { label: "Format Fails", val: "5-15%" },
                            { label: "Red Flags", val: "1-2 (Mid)" },
                            { label: "Exp. Gaps", val: "1-2 (Mid)" },
                          ],
                        },
                        {
                          level: "High",
                          color: "text-amber-500",
                          bg: "bg-amber-500/5",
                          border: "border-amber-500/20",
                          criteria: [
                            { label: "AI Prob.", val: "50-80%" },
                            { label: "Format Fails", val: "15-30%" },
                            { label: "Red Flags", val: "3+ or 1 Critical" },
                            { label: "Exp. Gaps", val: "3+ or 1 Critical" },
                          ],
                        },
                        {
                          level: "Critical",
                          color: "text-rose-500",
                          bg: "bg-rose-500/5",
                          border: "border-rose-500/20",
                          criteria: [
                            { label: "AI Prob.", val: "> 80%" },
                            { label: "Format Fails", val: "> 30%" },
                            { label: "Red Flags", val: "Job Hopping" },
                            { label: "Exp. Gaps", val: "Unverified" },
                          ],
                        },
                      ].map((risk) => (
                        <div
                          key={risk.level}
                          className={`${risk.bg} ${risk.border} border p-6 rounded-3xl flex flex-col gap-4`}
                        >
                          <h4
                            className={`${risk.color} text-lg font-black uppercase tracking-tighter`}
                          >
                            {risk.level}
                          </h4>
                          <div className="space-y-3">
                            {risk.criteria.map((c, i) => (
                              <div
                                key={i}
                                className="flex justify-between items-center border-b border-white/5 pb-2"
                              >
                                <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                                  {c.label}
                                </span>
                                <span className="text-[10px] text-slate-300 font-mono font-bold">
                                  {c.val}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Detailed Definitions */}
                  <div className="pt-8 border-t border-slate-800">
                    <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">
                      Key Terminology Index
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-2 mb-3">
                          <Radio className="w-5 h-5 text-blue-500" />
                          <h4 className="text-xs text-blue-400 font-black uppercase tracking-[0.2em]">
                            AI Probability
                          </h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                          A forensic metric (0-100%) indicating the likelihood that the text was synthetically generated. VERITAS scans for lexical entropy anomalies, pervasive stylistic mimicry, and high-constellation pattern clusters common in LLM architectures.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-2 mb-3">
                          <Database className="w-5 h-5 text-purple-500" />
                          <h4 className="text-xs text-purple-400 font-black uppercase tracking-[0.2em]">
                            Integrity Score
                          </h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                          An overarching composite metric evaluating structural cohesion, temporal consistency, and formatting. It determines if a document remains robust under multi-axis logical scrutiny and parses correctly against regulatory standards.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-2 mb-3">
                          <ShieldAlert className="w-5 h-5 text-rose-500" />
                          <h4 className="text-xs text-rose-400 font-black uppercase tracking-[0.2em]">
                            Red Flags
                          </h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed italic">
                          Critical anomalies or ethical violations identified within the text. This includes unverified claims, bias or fairness issues, lack of transparency, and structural manipulation (e.g. strategic obfuscation, synthetic policy timelines).
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-800">
                    <section>
                      <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <Database className="w-3 h-3 text-slate-500" />
                        Evidentiary Matrix
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed italic">
                        Factual "accuracy" and "reference" scores measure a
                        document's alignment with established public knowledge
                        bases and its adherence to formal citation protocols.
                        Failures here indicate low accountability or direct
                        logical fabrication.
                      </p>
                    </section>
                  </div>

                  <div className="pt-8 border-t border-slate-800/50">
                    <h4 className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                      <Scale className="w-3 h-3 text-emerald-500" />
                      AI Ethics Framework Compliance
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-3xl">
                      Ethical auditing aligns with{" "}
                      <span className="text-slate-300 font-bold">
                        NIST AI RMF
                      </span>
                      ,{" "}
                      <span className="text-slate-300 font-bold">
                        IEEE 7000
                      </span>
                      , and{" "}
                      <span className="text-slate-300 font-bold">
                        EU AI Act
                      </span>{" "}
                      transparency mandates. Fairness and bias scanning uses
                      high-sensitivity adversarial probing to detect
                      socioeconomic exclusivity, demographic stereotyping, and
                      lack of algorithmic transparency in document-wide
                      narratives.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-950/50 border-t border-slate-800 flex justify-between items-center px-10">
                <div className="flex items-center gap-4">
                  <Fingerprint className="w-5 h-5 text-slate-700" />
                  <p className="text-[9px] text-slate-600 font-mono uppercase tracking-[0.2em]">
                    Hash_Protocol: SHA-256_VERITAS_AUDIT_V4
                  </p>
                </div>
                <button
                  onClick={() => setShowGlossary(false)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-blue-600/20"
                >
                  Acknowledge
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50rem] h-[50rem] bg-blue-600/10 blur-[160px] rounded-full animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-purple-600/10 blur-[130px] rounded-full animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
        <div className="absolute top-[20%] right-[10%] w-[25rem] h-[25rem] bg-emerald-600/5 blur-[120px] rounded-full animate-pulse" style={{ animationDuration: '12s', animationDelay: '4s' }} />
      </div>

      <div className="flex flex-col flex-1 h-full w-full max-w-[1920px] mx-auto p-2 sm:p-4 md:p-6 lg:p-8 shrink-0 overflow-hidden relative z-10 z-[20]">
        {/* Header */}
        <header className="h-16 md:h-20 shrink-0 rounded-2xl md:rounded-[2rem] border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 md:px-8 shadow-2xl relative z-30 mb-4 md:mb-6">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              id="app-logo"
              className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
            >
              <ShieldCheck className="w-5 h-5 text-white" />
            </motion.div>
            <div className="flex flex-col">
              <h1 className="text-xl md:text-2xl font-black tracking-tighter text-white flex items-baseline gap-2">
                VERITAS
                <span className="text-blue-500 font-light italic tracking-normal">
                  GLOBAL
                </span>
                <div className="px-2 py-0.5 bg-blue-600/10 border border-blue-500/20 rounded-full flex items-center gap-1.5 ml-1 hidden sm:flex" id="beta-badge">
                   <span className="w-1 h-1 rounded-full bg-blue-500 animate-pulse" />
                   <span className="text-[8px] font-black tracking-widest text-blue-400 uppercase">BETA</span>
                </div>
              </h1>
              <p className="text-[9px] md:text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                Forensic Policy Audit Suite v4.2
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6 text-sm">
            <button
              onClick={() => setShowGlossary(true)}
              className="flex items-center gap-2 px-3 py-2 bg-slate-800/30 hover:bg-slate-800 rounded-xl border border-slate-700/50 transition-all group lg:min-w-0"
              title="Integrity Standards Glossary"
            >
              <HelpCircle className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 group-hover:text-white hidden sm:inline">
                Learn
              </span>
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700 transition-all group shadow-sm"
              title="System Settings"
            >
              <Settings className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 group-hover:text-white hidden sm:inline">
                Settings
              </span>
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700 transition-all group shadow-sm"
            >
              <History className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
              <span className="text-[10px] font-black tracking-[0.2em] text-slate-400 group-hover:text-white hidden sm:inline">
                History
              </span>
              {history.length > 0 && (
                <span className="w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center text-[8px] font-black ml-1 shadow-[0_0_10px_rgba(37,99,235,0.5)]">
                  {history.length}
                </span>
              )}
            </button>
            
            <div className="hidden lg:flex items-center gap-2 px-4 py-1.5 bg-slate-900/80 rounded-full border border-slate-800 shadow-inner">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></div>
              <span className="text-[9px] font-mono font-bold text-slate-400">
                SCANNER_ACTIVE: DE_EN_FR_AR_ZH_ES
              </span>
            </div>
            <div className="hidden md:flex gap-4 border-l border-slate-800 pl-4 md:pl-6 ml-1 md:ml-2">
              <div className="text-right hidden xl:block">
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">
                  Operator
                </p>
                <p className="text-[11px] font-mono font-bold text-slate-300">
                  Auth_User_Active
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-blue-400 uppercase shadow-inner">
                {report?.detected_language.slice(0, 2) || "VX"}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Layout */}
        <main className="flex-1 flex overflow-hidden relative z-10 bg-slate-900/30 rounded-2xl md:rounded-[2rem] border border-slate-800/60 backdrop-blur-md shadow-2xl">
          <AnimatePresence>{loading && <AnalysisLoader />}</AnimatePresence>

          <AnimatePresence mode="wait">
            {!report ? (
              <motion.div
                key="input-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto custom-scrollbar"
              >
                <div className="w-full max-w-7xl mx-auto flex flex-col gap-12 relative z-10 pb-12">
                  {/* Hero Header */}
                  <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-8 pt-4">
                    <div className="max-w-2xl text-center lg:text-left">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 mb-4 justify-center lg:justify-start"
                      >
                         <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-[10px] font-black tracking-widest text-blue-400 uppercase">
                           Next-Gen Forensics
                         </span>
                         <span className="w-1 h-1 rounded-full bg-slate-700" />
                         <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                           AI Integrity 4.0
                         </span>
                      </motion.div>
                      <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter leading-tight mb-4"
                      >
                        Secure your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-emerald-400 to-purple-500">Document Integrity</span> with Veritas.
                      </motion.h1>
                      <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-400 text-sm md:text-base max-w-xl font-medium leading-relaxed"
                      >
                        The world's most advanced forensic auditor for detecting AI hallucinations, structural bias, and compliance anomalies in real-time.
                      </motion.p>
                    </div>

                    <div className="hidden lg:grid grid-cols-2 gap-4">
                       <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-3xl min-w-[160px]">
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Engine Load</p>
                          <div className="flex items-center gap-2">
                             <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div animate={{ width: "35%" }} className="h-full bg-emerald-500" />
                             </div>
                             <span className="text-[10px] font-mono font-bold text-emerald-500">OPTIMAL</span>
                          </div>
                       </div>
                       <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-3xl min-w-[160px]">
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Active Nodes</p>
                          <div className="flex items-center gap-2">
                             <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                                <motion.div animate={{ width: "88%" }} className="h-full bg-blue-500" />
                             </div>
                             <span className="text-[10px] font-mono font-bold text-blue-500">1,244</span>
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
                    {/* Main Interaction Zone */}
                    <div className="space-y-8">
                      {/* Document Intake Bento */}
                      <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className={`relative group rounded-[2.5rem] border-2 transition-all duration-500 overflow-hidden ${isHoveringDropZone ? 'border-blue-500/50 bg-blue-500/5 shadow-[0_0_100px_rgba(59,130,246,0.1)]' : 'border-slate-800/50 bg-slate-950/40'}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        <div className="absolute inset-0 grid-overlay opacity-20" />
                        
                        <div className="p-8 md:p-12 flex flex-col gap-8 relative z-10">
                          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-2xl ${pendingFile ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : 'bg-blue-600/10 text-blue-500 border border-blue-500/20'}`}>
                                {pendingFile ? <CheckCircle className="w-7 h-7" /> : <FileUp className="w-7 h-7" />}
                              </div>
                              <div>
                                <h2 className="text-xl font-black text-white uppercase tracking-widest">
                                  {pendingFile ? "Document Ready" : "Document Intake"}
                                </h2>
                                <p className="text-xs text-slate-500 font-medium">
                                  {pendingFile ? `Vaulting ${pendingFile.name}` : "Drag files here or paste your text below"}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-3">
                              <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                accept="application/pdf"
                                className="hidden"
                              />
                              <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={pdfExtracting || loading}
                                className={`px-6 py-3 text-[10px] font-black tracking-widest rounded-2xl transition-all flex items-center gap-2 border shadow-xl active:scale-95 ${
                                  pdfExtracting
                                    ? "bg-slate-800 border-blue-500/30 text-blue-400 cursor-wait"
                                    : "bg-slate-900 border-slate-700 text-slate-400 hover:text-white hover:border-blue-500/50"
                                }`}
                              >
                                {pdfExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                <span>{pdfExtracting ? "PROCURING..." : "SELECT PDF"}</span>
                              </button>
                              
                              <button
                                onClick={() => setShowComparison(true)}
                                className="px-6 py-3 text-[10px] font-black tracking-widest rounded-2xl transition-all flex items-center gap-2 border bg-slate-900 border-slate-700 text-slate-400 hover:text-white hover:border-purple-500/50 shadow-xl active:scale-95"
                              >
                                <Scale className="w-4 h-4" />
                                <span>COMPARE</span>
                              </button>

                              <select
                                value={selectedLanguage}
                                onChange={(e) => setSelectedLanguage(e.target.value)}
                                className="bg-slate-900 border border-slate-700 text-[10px] font-black tracking-widest text-slate-400 rounded-2xl px-6 py-3 focus:outline-none focus:border-blue-500 transition-all cursor-pointer uppercase hover:text-white"
                              >
                                {LANGUAGES.map(l => (
                                  <option key={l.code} value={l.code}>{l.label.toUpperCase()}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className={`relative px-6 py-8 rounded-[2rem] border transition-all duration-300 ${text.length > 0 ? 'bg-black/40 border-blue-500/20 shadow-inner' : 'bg-black/20 border-slate-800 hover:border-slate-700'}`}>
                            {text.length === 0 && !pdfExtracting && (
                               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-20">
                                  <Scan className="w-16 h-16 text-slate-500 mb-4" />
                                  <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">System Standby</p>
                               </div>
                            )}
                            
                            {pdfExtracting && (
                               <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-slate-950/60 backdrop-blur-sm rounded-[1.8rem]">
                                  <div className="text-center space-y-4">
                                     <div className="relative">
                                        <RefreshCw className="w-12 h-12 text-blue-500 animate-spin opacity-20" />
                                        <FileSearch className="w-6 h-6 text-blue-400 absolute inset-0 m-auto animate-pulse" />
                                     </div>
                                     <div className="space-y-1">
                                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
                                           {extractionProgress?.isOcr ? "Neural OCR Scan" : "Extracting Text Stream"}
                                        </p>
                                        <p className="text-[9px] font-mono text-slate-500 font-bold">
                                           PAGE_{extractionProgress?.currentPage || 0}_OF_{extractionProgress?.totalPages || 0}
                                        </p>
                                     </div>
                                  </div>
                                </div>
                            )}

                            <textarea
                              value={text}
                              onChange={handleTextChange}
                              placeholder="Analysis starts with input. Paste policy text, legal drafts, or press releases here for forensic validation..."
                              className="w-full h-80 bg-transparent border-none focus:ring-0 text-slate-200 placeholder-slate-700 text-lg md:text-xl font-medium leading-relaxed resize-none p-0 outline-none custom-scrollbar"
                            />
                            
                            <div className="mt-8 flex justify-between items-center border-t border-white/5 pt-6">
                              <div className="flex gap-6 items-center">
                                <div className="flex items-center gap-2 group relative">
                                  <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.6)] ${text.length > 50 ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                                  <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest">Buffer_Integrity</span>
                                </div>
                                <div className="flex items-center gap-4 text-[9px] font-mono text-slate-600 font-bold">
                                   <span>LEN: {text.length.toLocaleString()}</span>
                                   <span>WORDS: {text.trim() ? text.trim().split(/\s+/).length : 0}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                 {text.length > 0 && (
                                   <button 
                                     onClick={() => { setText(""); setPendingFile(null); }}
                                     className="text-[10px] font-black text-slate-500 hover:text-rose-500 uppercase tracking-widest transition-colors"
                                   >
                                     Clear Vault
                                   </button>
                                 )}
                                 <motion.button
                                   whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(37, 99, 235, 0.4)" }}
                                   whileTap={{ scale: 0.95 }}
                                   onClick={runAnalysis}
                                   disabled={loading || text.length < 50}
                                   className={`px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center gap-3 transition-all ${
                                      text.length < 50 ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700' : 'bg-blue-600 text-white shadow-2xl'
                                   }`}
                                 >
                                    <Fingerprint className="w-5 h-5" />
                                    <span>Execute Audit</span>
                                 </motion.button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>

                      {/* Capabilities Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {[
                           { 
                             icon: <Zap className="w-5 h-5 text-blue-500" />, 
                             title: "AI Detection", 
                             desc: "Multi-axis scan for LLM fingerprints, stylistic mimicry, and synthetic markers.",
                             color: "blue"
                           },
                           { 
                             icon: <Microscope className="w-5 h-5 text-emerald-500" />, 
                             title: "Forensic OCR", 
                             desc: "Neural text reconstruction from complex PDF structures and unreadable scans.",
                             color: "emerald"
                           },
                           { 
                             icon: <Scaling className="w-5 h-5 text-purple-500" />, 
                             title: "Cross-Language", 
                             desc: "Support for 20+ world languages with deep cultural and idiomatic sensitivity.",
                             color: "purple"
                           }
                         ].map((cap, i) => (
                           <motion.div
                             key={cap.title}
                             initial={{ opacity: 0, y: 20 }}
                             animate={{ opacity: 1, y: 0 }}
                             transition={{ delay: 0.4 + i * 0.1 }}
                             className="p-6 rounded-[2rem] bg-slate-900/40 border border-slate-800/80 hover:border-slate-700 transition-all group"
                           >
                              <div className={`w-10 h-10 rounded-xl bg-${cap.color}-500/10 flex items-center justify-center border border-${cap.color}-500/20 mb-4 group-hover:scale-110 transition-transform`}>
                                 {cap.icon}
                              </div>
                              <h4 className="text-[11px] font-black text-white uppercase tracking-widest mb-2">{cap.title}</h4>
                              <p className="text-[10px] text-slate-500 leading-relaxed font-medium uppercase tracking-tighter opacity-80">{cap.desc}</p>
                           </motion.div>
                         ))}
                      </div>
                    </div>

                    {/* Sidebar: Telemetry & Examples */}
                    <aside className="space-y-8 flex flex-col">
                      <motion.div 
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="p-8 rounded-[2.5rem] bg-slate-950 border border-slate-800 relative overflow-hidden group shadow-2xl"
                      >
                         <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent opacity-50" />
                         <div className="relative z-10 space-y-6">
                            <div className="flex items-center justify-between">
                               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">System Telemetry</h3>
                               <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                            </div>
                            
                            <div className="space-y-4 pt-2">
                               <div className="flex justify-between items-end border-b border-white/5 pb-3">
                                  <div className="space-y-1">
                                     <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Global Load</p>
                                     <p className="text-xl font-mono font-bold text-slate-200">2.41<span className="text-xs text-slate-600 ml-1">GB/S</span></p>
                                  </div>
                                  <div className="h-4 w-12 bg-slate-900 rounded flex items-end gap-0.5 p-1">
                                     <div className="w-1 bg-emerald-500 h-1/2" />
                                     <div className="w-1 bg-emerald-500 h-3/4" />
                                     <div className="w-1 bg-emerald-500 h-1/3" />
                                     <div className="w-1 bg-emerald-500 h-2/3" />
                                  </div>
                               </div>
                               <div className="flex justify-between items-end border-b border-white/5 pb-3">
                                  <div className="space-y-1">
                                     <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Neural Accuracy</p>
                                     <p className="text-xl font-mono font-bold text-slate-200">99.88<span className="text-xs text-slate-600 ml-1">%</span></p>
                                  </div>
                                  <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                               </div>
                               <div className="flex justify-between items-end">
                                  <div className="space-y-1">
                                     <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Session Uptime</p>
                                     <p className="text-xl font-mono font-bold text-slate-200">14.2<span className="text-xs text-slate-600 ml-1">HRS</span></p>
                                  </div>
                                  <div className="flex items-center gap-1">
                                     <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                     <p className="text-[8px] font-black text-emerald-500 tracking-tighter">LIVE</p>
                                  </div>
                               </div>
                            </div>
                            
                            <div className="pt-4 mt-2">
                               <p className="text-[9px] text-slate-500 font-medium italic border-l-2 border-blue-500/30 pl-3 leading-relaxed">
                                 "Verification protocols have peaked at 99.8% precision for lexical entropy identification in the last cycle."
                               </p>
                            </div>
                         </div>
                      </motion.div>

                      <div className="space-y-4">
                         <div className="flex items-center justify-between px-2">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Sample Vaults</h3>
                            <div className="h-[1px] flex-1 bg-slate-800/50 mx-4" />
                         </div>
                         <div className="grid grid-cols-1 gap-4">
                            {EXAMPLES.map((ex, idx) => (
                              <motion.button
                                key={idx}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 + idx * 0.1 }}
                                whileHover={{ x: 4, backgroundColor: "rgba(30, 41, 59, 0.6)", borderColor: "rgba(59, 130, 246, 0.3)" }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => {
                                  setText(ex.text);
                                  setPendingFile(null);
                                  setValidationError(validateInput(ex.text));
                                }}
                                className="w-full text-left p-6 rounded-[2rem] bg-slate-900 border border-slate-800 transition-all group overflow-hidden shadow-xl"
                              >
                                <div className="flex flex-col gap-2">
                                  <div className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] group-hover:text-blue-300 transition-colors flex items-center justify-between">
                                    {ex.label}
                                    <ArrowRight className="w-3 h-3 -translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-blue-500" />
                                  </div>
                                  <p className="text-[10px] text-slate-500 font-bold leading-relaxed uppercase tracking-tighter opacity-80">
                                    {ex.description}
                                  </p>
                                </div>
                              </motion.button>
                            ))}
                         </div>
                      </div>

                      <div className="mt-auto p-8 rounded-[2.5rem] bg-gradient-to-br from-slate-900/80 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden group">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl group-hover:bg-blue-500/10 transition-all" />
                         <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                               <ShieldCheck className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                               <p className="text-[10px] font-black text-white uppercase tracking-widest">Protocol v4.2</p>
                               <p className="text-[9px] text-slate-600 font-mono">STATUS: ENFORCED</p>
                            </div>
                         </div>
                         <p className="text-[10px] text-slate-500 font-medium leading-relaxed uppercase tracking-tighter mb-4 opacity-80">
                            VERITAS utilizes advanced linguistic hashing to ensure the preservation of data sovereignty and authenticity.
                         </p>
                         <button 
                            onClick={() => setShowGlossary(true)}
                            className="w-full py-3 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black text-slate-400 hover:text-white hover:bg-white/10 transition-all uppercase tracking-widest"
                         >
                            Explore Standards
                         </button>
                      </div>
                    </aside>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="report-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden relative custom-scrollbar"
              >
                {/* Left Rail: Meta & Scores */}
                <motion.aside
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                  className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950/60 p-4 sm:p-6 flex flex-col gap-6 lg:gap-8 lg:overflow-y-auto shrink-0 z-20 backdrop-blur-md custom-scrollbar"
                >
                  <div className="grid grid-cols-2 gap-4 justify-items-center mb-6">
                    <section className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-2 group relative cursor-help mb-4">
                        <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-60 text-center">
                          Overall Integrity
                        </label>
                        <Info className="w-3 h-3 text-slate-600 hidden lg:block" />
                        <InfoTooltip text="Unified security metric mapping linguistic, structural, and factual signals. 0-100% scale." />
                      </div>
                      <ScoreRing
                        score={report.integrity_score}
                        label="Integrity"
                        size={100}
                      />
                    </section>
                    
                    <section className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-2 group relative cursor-help mb-4">
                        <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-60 text-center">
                          Data Accuracy
                        </label>
                        <Info className="w-3 h-3 text-slate-600 hidden lg:block" />
                        <InfoTooltip text="Match score for data accuracy and logical soundness. 100% means optimal accuracy." />
                      </div>
                      <ScoreRing
                        score={report.accuracy_score}
                        label="Accuracy"
                        size={100}
                      />
                    </section>

                    <section className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-2 group relative cursor-help mb-4">
                        <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-60 text-center">
                          Experience Match
                        </label>
                        <Info className="w-3 h-3 text-slate-600 hidden lg:block" />
                        <InfoTooltip text="Score based on references, citations, and experience relevance. 100% means fully verified." />
                      </div>
                      <ScoreRing
                        score={report.reference_score}
                        label="Reference"
                        size={100}
                      />
                    </section>

                    <section className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-2 group relative cursor-help mb-4">
                        <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-60 text-center">
                          Hallucination
                        </label>
                        <Info className="w-3 h-3 text-slate-600 hidden lg:block" />
                        <InfoTooltip text="Density of factual fabricated entities and logical contradictions. 0% is optimal." />
                      </div>
                      <ScoreRing
                        score={report.hallucination_score}
                        label="Factual"
                        size={100}
                      />
                    </section>

                    <section className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-2 group relative cursor-help mb-4">
                        <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-60 text-center">
                          AI Ethics
                        </label>
                        <Info className="w-3 h-3 text-slate-600 hidden lg:block" />
                        <InfoTooltip text="Evaluation of fairness, bias, and transparency markers. 100% indicates full compliance." />
                      </div>
                      <ScoreRing
                        score={report.ethics_score}
                        label="Ethics"
                        size={100}
                      />
                    </section>

                    <section className="flex flex-col items-center w-full">
                      <div className="flex items-center gap-2 group relative cursor-help mb-4">
                        <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-60 text-center">
                          Linguistics
                        </label>
                        <Info className="w-3 h-3 text-slate-600 hidden lg:block" />
                        <InfoTooltip text="Analysis of idiomatic expressions, cultural context, and linguistic anomalies. 100% means human-like." />
                      </div>
                      <ScoreRing
                        score={report.linguistic_score}
                        label="Language"
                        size={100}
                      />
                    </section>
                  </div>

                  <section className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
                    <div className="bg-black/40 p-3 rounded-lg border border-slate-800/80 flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        {getDocumentIcon(report.document_type || "")}
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">
                          Document Category
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-200 mt-1 uppercase">
                        {report.document_type || "Unclassified"}
                      </p>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-slate-800/80 group relative cursor-help">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">
                          Risk Exposure
                        </p>
                        <Info className="w-2.5 h-2.5 text-slate-600 hidden lg:block" />
                      </div>
                      <p
                        className={`text-sm font-black uppercase ${getRiskColor(report.risk_level)}`}
                      >
                        {report.risk_level} LEVEL
                      </p>
                      <InfoTooltip text="Calculated based on detected anomalies, AI probability, and verification failures. Higher levels necessitate manual auditing." />
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-slate-800/80">
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-1">
                        Lexical Volume
                      </p>
                      <p className="text-sm font-bold text-slate-200">
                        {report.word_count.toLocaleString()} TOKENS_V4
                      </p>
                    </div>
                  </section>

                  <div className="mt-auto pt-6 border-t border-slate-800 flex flex-col gap-3">
                    <button
                      onClick={() => {
                        setText("");
                        setReport(null);
                        setValidationError(null);
                        setError(null);
                      }}
                      className="w-full py-3 bg-slate-800/50 text-slate-400 font-bold rounded border border-slate-700 hover:bg-slate-800 hover:text-white transition-all text-[10px] uppercase tracking-widest"
                    >
                      Purge & Reset
                    </button>
                    <button
                      onClick={() => {
                        alert(
                          "Generating audit trail preview... (Audit mode active)",
                        );
                      }}
                      className="w-full py-3 bg-blue-700 text-white font-black rounded shadow-lg shadow-blue-500/20 active:scale-95 transition-transform text-[10px] uppercase tracking-widest border border-blue-600/30"
                    >
                      Generate Preview
                    </button>
                  </div>
                </motion.aside>

                {/* Center: Detailed Findings */}
                <section className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col lg:overflow-hidden bg-slate-950 min-h-[600px] lg:min-h-0">
                  <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between mb-8 shrink-0 gap-6">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-2xl font-black tracking-tight text-white uppercase italic">
                        Forensic Breakdown
                      </h2>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                          Classification:
                        </span>
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                          {report.document_type || "Uncategorized"}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full xl:w-auto">
                      <nav className="flex flex-1 sm:flex-initial bg-black/60 rounded-lg p-1 border border-slate-800 overflow-x-auto hide-scrollbar sm:min-w-0 shadow-inner">
                        <TabNavItem
                          active={activeTab === "forensics"}
                          onClick={() => setActiveTab("forensics")}
                          label="Forensics"
                        />
                        <TabNavItem
                          active={activeTab === "evidence"}
                          onClick={() => setActiveTab("evidence")}
                          label="Data Accuracy"
                        />
                        <TabNavItem
                          active={activeTab === "structure"}
                          onClick={() => setActiveTab("structure")}
                          label="Structural Integrity"
                        />
                        <TabNavItem
                          active={activeTab === "hallucinations"}
                          onClick={() => setActiveTab("hallucinations")}
                          label="Hallucinations"
                        />
                        <TabNavItem
                          active={activeTab === "linguistics"}
                          onClick={() => setActiveTab("linguistics")}
                          label="Linguistics"
                        />
                        <TabNavItem
                          active={activeTab === "ethics"}
                          onClick={() => setActiveTab("ethics")}
                          label="AI Ethics"
                        />
                      </nav>
                      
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

                        disabled={isSharing}
                        className="flex items-center justify-center h-10 px-4 gap-2 bg-slate-800/50 hover:bg-slate-700 disabled:opacity-50 text-slate-300 rounded-lg border border-slate-700 transition lg:whitespace-nowrap shrink-0"
                        title="Share Report"
                      >
                        {isSharing ? (
                          <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                        ) : shareSuccess ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Share2 className="w-4 h-4" />
                        )}
                        <span className="text-[10px] uppercase font-black tracking-widest">
                          {isSharing
                            ? "GENERATING"
                            : shareSuccess
                              ? "LINK COPIED"
                              : "SHARE"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 lg:overflow-y-auto pr-0 lg:pr-2 custom-scrollbar relative">
                    <AnimatePresence mode="wait">
                      {activeTab === "forensics" && (
                        <motion.div
                          key="tab-forensics"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                             <DNAStatCard 
                                label="Authenticity" 
                                value={100 - report.ai_probability} 
                                icon={<ShieldCheck className="w-4 h-4" />}
                                color="text-emerald-500"
                                sub="Human origin probability"
                             />
                             <DNAStatCard 
                                label="Data Accuracy" 
                                value={report.accuracy_score} 
                                icon={<Target className="w-4 h-4" />}
                                color="text-blue-500"
                                sub="Factual integrity scan"
                             />
                             <DNAStatCard 
                                label="Citation Strength" 
                                value={report.reference_score} 
                                icon={<BookOpen className="w-4 h-4" />}
                                color="text-purple-500"
                                sub="Evidentiary depth index"
                             />
                             <DNAStatCard 
                                label="Logic Coherence" 
                                value={report.hallucination_score} 
                                icon={<Cpu className="w-4 h-4" />}
                                color="text-amber-500"
                                sub="Structural continuity"
                             />
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 mb-8">
                             <div className="space-y-6">
                                <ProbabilityBars
                                  ai_probability={report.ai_probability}
                                />
                                <ForensicRadar report={report} />
                             </div>
                              {(() => {
                                const riskStyle = getAiRiskStyle(report.ai_probability);
                                return (
                                  <motion.div
                                    whileHover={{
                                      y: -4,
                                      backgroundColor: riskStyle.hoverBg,
                                    }}
                                    className={`p-6 ${riskStyle.bg} border ${riskStyle.border} rounded-3xl transition-all group relative flex flex-col justify-center`}
                                  >
                                    <div className="flex items-center gap-2 mb-3">
                                      <AlertTriangle className={`w-4 h-4 ${riskStyle.iconColor}`} />
                                      <span className={`text-[10px] uppercase font-black ${riskStyle.iconColor} tracking-widest`}>
                                        Forensic Verdict
                                      </span>
                                    </div>
                                    <p className={`text-2xl font-mono font-bold ${riskStyle.valueText} text-shadow-sm`}>
                                      {report.ai_verdict_label || "PENDING"}
                                    </p>
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                       <span className="text-[9px] text-slate-500 font-mono uppercase">Certainty: {Math.max(100 - report.ai_probability, report.ai_probability)}%</span>
                                    </div>
                                    <InfoTooltip
                                      text={`AI Probability: ${report.ai_probability}%. Indicates the density of machine-generated fingerprints and structural predictability.`}
                                    />
                                  </motion.div>
                                );
                              })()}
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest px-1">
                              Structural Pattern Logs
                            </label>
                            <motion.div
                              className="space-y-4"
                              variants={{
                                show: { transition: { staggerChildren: 0.08 } },
                              }}
                              initial="hidden"
                              animate="show"
                            >
                              {report.ai_indicators.map((ind, i) => (
                                <motion.div
                                  key={i}
                                  variants={{
                                    hidden: { opacity: 0, x: -15 },
                                    show: { opacity: 1, x: 0 },
                                  }}
                                  whileHover={{
                                    x: 8,
                                    backgroundColor: "rgba(30, 41, 59, 0.6)",
                                    borderColor: "rgba(59, 130, 246, 0.3)",
                                  }}
                                  className="p-4 bg-slate-950/50 border border-slate-900 rounded-xl flex items-center gap-4 group transition-all duration-300"
                                >
                                  <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_12px_#3b82f6] group-hover:scale-125 transition-transform" />
                                  <p className="text-sm text-slate-400 group-hover:text-slate-100 transition-colors leading-relaxed font-medium">
                                    {ind}
                                  </p>
                                </motion.div>
                              ))}
                            </motion.div>
                          </div>
                        </motion.div>
                      )}
                      {activeTab === "evidence" && (
                        <motion.div
                          key="tab-evidence"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="space-y-10"
                        >
                          {/* Advanced Filters */}
                          <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-4 items-center mb-8 justify-between">
                            <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                              SEVERITY FILTER:
                            </span>
                            <div className="flex gap-2 w-full sm:w-auto">
                              {(["all", "low", "medium", "high"] as const).map(
                                (sev) => (
                                  <button
                                    key={sev}
                                    onClick={() => setSeverityFilter(sev)}
                                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      severityFilter === sev
                                        ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {sev.toUpperCase()}
                                  </button>
                                ),
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-3 mb-6">
                              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-amber-500/20"></span>
                              <label className="text-[10px] text-amber-500 uppercase font-black tracking-widest flex items-center gap-2 group relative cursor-help">
                                <Info className="w-3 h-3" /> Evidentiary Gap
                                Analysis
                                <InfoTooltip text="Analyzes document claims against established factual frameworks. Highlights missing substantiation or unverified projections." />
                              </label>
                              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-amber-500/20"></span>
                            </div>

                            <div className="flex items-center gap-3 mb-4 bg-slate-900/30 p-3 rounded-xl border border-slate-800/80">
                              <Search className="w-3 h-3 text-slate-500" />
                              <input
                                type="text"
                                value={accuracySearch}
                                onChange={(e) =>
                                  setAccuracySearch(e.target.value)
                                }
                                placeholder="SEARCH ACCURACY ISSUES..."
                                className="bg-transparent border-none focus:ring-0 text-[10px] font-black tracking-widest text-slate-300 placeholder-slate-700 w-full uppercase"
                              />
                            </div>

                            <div className="space-y-4">
                              {report.accuracy_issues
                                .filter(
                                  (iss) =>
                                    severityFilter === "all" ||
                                    getSeverity(iss) === severityFilter,
                                )
                                .filter(
                                  (iss) =>
                                    !accuracySearch ||
                                    iss.issue
                                      .toLowerCase()
                                      .includes(accuracySearch.toLowerCase()),
                                ).length > 0 ? (
                                report.accuracy_issues
                                  .filter(
                                    (iss) =>
                                      severityFilter === "all" ||
                                      getSeverity(iss) === severityFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      !accuracySearch ||
                                      iss.issue
                                        .toLowerCase()
                                        .includes(accuracySearch.toLowerCase()),
                                  )
                                  .map((iss, i) => (
                                    <motion.div
                                      key={`acc-${i}`}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                    >
                                      <IssueCard issue={iss} computedSeverity={getSeverity(iss)} />
                                    </motion.div>
                                  ))
                              ) : (
                                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl opacity-60">
                                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase italic">
                                    No matching accuracy issues identified.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-6">
                              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-blue-500/20"></span>
                              <label className="text-[10px] text-blue-500 uppercase font-black tracking-widest flex items-center gap-2 group relative cursor-help">
                                <BookOpen className="w-3 h-3" /> Citation
                                Integrity
                                <InfoTooltip text="Evaluates source mapping and attribution transparency. Checks for orphaned claims and valid evidentiary links." />
                              </label>
                              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-blue-500/20"></span>
                            </div>

                            <div className="flex items-center gap-3 mb-4 bg-slate-900/30 p-3 rounded-xl border border-slate-800/80">
                              <Search className="w-3 h-3 text-slate-500" />
                              <input
                                type="text"
                                value={referenceSearch}
                                onChange={(e) =>
                                  setReferenceSearch(e.target.value)
                                }
                                placeholder="SEARCH CITATION ISSUES..."
                                className="bg-transparent border-none focus:ring-0 text-[10px] font-black tracking-widest text-slate-300 placeholder-slate-700 w-full uppercase"
                              />
                            </div>

                            <div className="space-y-4">
                              {report.reference_issues
                                .filter(
                                  (iss) =>
                                    severityFilter === "all" ||
                                    getSeverity(iss) === severityFilter,
                                )
                                .filter(
                                  (iss) =>
                                    !referenceSearch ||
                                    iss.issue
                                      .toLowerCase()
                                      .includes(referenceSearch.toLowerCase()),
                                ).length > 0 ? (
                                report.reference_issues
                                  .filter(
                                    (iss) =>
                                      severityFilter === "all" ||
                                      getSeverity(iss) === severityFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      !referenceSearch ||
                                      iss.issue
                                        .toLowerCase()
                                        .includes(
                                          referenceSearch.toLowerCase(),
                                        ),
                                  )
                                  .map((iss, i) => (
                                    <motion.div
                                      key={`ref-${i}`}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                    >
                                      <IssueCard issue={iss} computedSeverity={getSeverity(iss)} />
                                    </motion.div>
                                  ))
                              ) : (
                                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl opacity-60">
                                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase italic">
                                    No matching reference issues identified.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "structure" && (
                        <motion.div
                          key="tab-structure"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="space-y-10"
                        >
                          {/* Advanced Filters */}
                          <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-4 items-center mb-8 justify-between">
                            <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                              SEVERITY FILTER:
                            </span>
                            <div className="flex gap-2 w-full sm:w-auto">
                              {(["all", "low", "medium", "high"] as const).map(
                                (sev) => (
                                  <button
                                    key={sev}
                                    onClick={() => setSeverityFilter(sev)}
                                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      severityFilter === sev
                                        ? "bg-slate-700 border-slate-500 text-white shadow-lg shadow-slate-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {sev.toUpperCase()}
                                  </button>
                                ),
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-3 mb-6">
                              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-slate-500/20"></span>
                              <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest flex items-center gap-2 group relative cursor-help">
                                <FileText className="w-3 h-3" /> Regulatory Structural Analysis
                                <InfoTooltip text="Evaluates structural consistency and adherence to standardized policy frameworks." />
                              </label>
                              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-slate-500/20"></span>
                            </div>

                            <div className="flex items-center gap-3 mb-4 bg-slate-900/30 p-3 rounded-xl border border-slate-800/80">
                              <Search className="w-3 h-3 text-slate-500" />
                              <input
                                type="text"
                                value={scalingSearch}
                                onChange={(e) =>
                                  setScalingSearch(e.target.value)
                                }
                                placeholder="SEARCH STRUCTURAL ISSUES..."
                                className="bg-transparent border-none focus:ring-0 text-[10px] font-black tracking-widest text-slate-300 placeholder-slate-700 w-full uppercase"
                              />
                            </div>

                            <div className="space-y-4">
                              {report.structural_issues && report.structural_issues
                                .filter(
                                  (iss) =>
                                    severityFilter === "all" ||
                                    getSeverity(iss) === severityFilter,
                                )
                                .filter(
                                  (iss) =>
                                    !scalingSearch ||
                                    iss.issue
                                      .toLowerCase()
                                      .includes(scalingSearch.toLowerCase()),
                                ).length > 0 ? (
                                report.structural_issues
                                  .filter(
                                    (iss) =>
                                      severityFilter === "all" ||
                                      getSeverity(iss) === severityFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      !scalingSearch ||
                                      iss.issue
                                        .toLowerCase()
                                        .includes(scalingSearch.toLowerCase()),
                                  )
                                  .map((iss, i) => (
                                    <motion.div
                                      key={`str-${i}`}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                    >
                                      <IssueCard issue={iss} computedSeverity={getSeverity(iss)} />
                                    </motion.div>
                                  ))
                              ) : (
                                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl opacity-60">
                                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase italic">
                                    No structural issues detected.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "hallucinations" && (
                        <motion.div
                          key="tab-hallucinations"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="space-y-10"
                        >
                          {/* Advanced Filters */}
                          <div className="space-y-4 mb-8">
                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
                              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                SEVERITY:
                              </span>
                              <div className="flex gap-2 w-full sm:w-auto">
                                {(
                                  ["all", "low", "medium", "high"] as const
                                ).map((sev) => (
                                  <button
                                    key={sev}
                                    onClick={() => setSeverityFilter(sev)}
                                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      severityFilter === sev
                                        ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {sev.toUpperCase()}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
                              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                CATEGORY FILTER:
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {(
                                  [
                                    "all",
                                    "factual_error",
                                    "logical_gap",
                                    "misinformation",
                                    "entity_fabrication",
                                  ] as const
                                ).map((cat) => (
                                  <button
                                    key={cat}
                                    onClick={() =>
                                      setHallucinationCategoryFilter(cat)
                                    }
                                    className={`px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      hallucinationCategoryFilter === cat
                                        ? "bg-red-600 border-red-500 text-white shadow-lg shadow-red-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {cat === "all"
                                      ? "ALL_CATEGORIES"
                                      : cat.toUpperCase().replace(/_/g, " ")}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-3 mb-6">
                              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-red-500/20"></span>
                              <label className="text-[10px] text-red-500 uppercase font-black tracking-widest flex items-center gap-2 group relative cursor-help">
                                <Fingerprint className="w-3 h-3" />{" "}
                                Structural Integrity Analyzer
                                <InfoTooltip text="Identifies unreadable sections, formatting anomalies, and structural parsing failures that affect regulatory audit readiness." />
                              </label>
                              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-red-500/20"></span>
                            </div>

                            <div className="flex items-center gap-3 mb-4 bg-slate-900/30 p-3 rounded-xl border border-slate-800/80">
                              <Search className="w-3 h-3 text-slate-500" />
                              <input
                                type="text"
                                value={hallucinationSearch}
                                onChange={(e) =>
                                  setHallucinationSearch(e.target.value)
                                }
                                placeholder="SEARCH ISSUES..."
                                className="bg-transparent border-none focus:ring-0 text-[10px] font-black tracking-widest text-slate-300 placeholder-slate-700 w-full uppercase"
                              />
                            </div>

                            <div className="space-y-4">
                              {report.hallucinations
                                .filter(
                                  (iss) =>
                                    severityFilter === "all" ||
                                    getSeverity(iss) === severityFilter,
                                )
                                .filter(
                                  (iss) =>
                                    hallucinationCategoryFilter === "all" ||
                                    iss.category ===
                                      hallucinationCategoryFilter,
                                )
                                .filter(
                                  (iss) =>
                                    !hallucinationSearch ||
                                    iss.issue
                                      .toLowerCase()
                                      .includes(
                                        hallucinationSearch.toLowerCase(),
                                      ),
                                ).length > 0 ? (
                                report.hallucinations
                                  .filter(
                                    (iss) =>
                                      severityFilter === "all" ||
                                      getSeverity(iss) === severityFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      hallucinationCategoryFilter === "all" ||
                                      iss.category ===
                                        hallucinationCategoryFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      !hallucinationSearch ||
                                      iss.issue
                                        .toLowerCase()
                                        .includes(
                                          hallucinationSearch.toLowerCase(),
                                        ),
                                  )
                                  .map((iss, i) => (
                                    <motion.div
                                      key={`hal-${i}`}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                    >
                                      <HallucinationCard issue={iss} computedSeverity={getSeverity(iss)} />
                                    </motion.div>
                                  ))
                              ) : (
                                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl opacity-60">
                                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase italic">
                                    No critical hallucinations detected.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "ethics" && (
                        <motion.div
                          key="tab-ethics"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="space-y-10"
                        >
                          <div className="space-y-4 mb-8">
                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
                              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                SEVERITY:
                              </span>
                              <div className="flex gap-2 w-full sm:w-auto">
                                {(
                                  ["all", "low", "medium", "high"] as const
                                ).map((sev) => (
                                  <button
                                    key={sev}
                                    onClick={() => setSeverityFilter(sev)}
                                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      severityFilter === sev
                                        ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {sev.toUpperCase()}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
                              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                ETHICS CATEGORY:
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {(
                                  [
                                    "all",
                                    "fairness",
                                    "bias",
                                    "transparency",
                                    "grammatical_error",
                                    "unverified_claim",
                                  ] as const
                                ).map((cat) => (
                                  <button
                                    key={cat}
                                    onClick={() => setEthicsCategoryFilter(cat)}
                                    className={`px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      ethicsCategoryFilter === cat
                                        ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {cat === "all"
                                      ? "ALL_STANDARDS"
                                      : cat.toUpperCase().replace(/_/g, " ")}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-3 mb-6">
                              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-emerald-500/20"></span>
                              <label className="text-[10px] text-emerald-500 uppercase font-black tracking-widest flex items-center gap-2 group relative cursor-help">
                                <Scale className="w-3 h-3" /> Compliance Red Flag Audit
                                <InfoTooltip text="Analyzes content for red flags such as contradictory clauses, pervasive ambiguity, or unverified exaggerations." />
                              </label>
                              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-emerald-500/20"></span>
                            </div>

                            <div className="flex items-center gap-3 mb-4 bg-slate-900/30 p-3 rounded-xl border border-slate-800/80">
                              <Search className="w-3 h-3 text-slate-500" />
                              <input
                                type="text"
                                value={ethicsSearch}
                                onChange={(e) =>
                                  setEthicsSearch(e.target.value)
                                }
                                placeholder="SEARCH ETHICS ISSUES..."
                                className="bg-transparent border-none focus:ring-0 text-[10px] font-black tracking-widest text-slate-300 placeholder-slate-700 w-full uppercase"
                              />
                            </div>

                            <div className="space-y-4">
                              {report.ethics_issues
                                .filter(
                                  (iss) =>
                                    severityFilter === "all" ||
                                    getSeverity(iss) === severityFilter,
                                )
                                .filter(
                                  (iss) =>
                                    ethicsCategoryFilter === "all" ||
                                    iss.category === ethicsCategoryFilter,
                                )
                                .filter(
                                  (iss) =>
                                    !ethicsSearch ||
                                    iss.issue
                                      .toLowerCase()
                                      .includes(ethicsSearch.toLowerCase()),
                                ).length > 0 ? (
                                report.ethics_issues
                                  .filter(
                                    (iss) =>
                                      severityFilter === "all" ||
                                      getSeverity(iss) === severityFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      ethicsCategoryFilter === "all" ||
                                      iss.category === ethicsCategoryFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      !ethicsSearch ||
                                      iss.issue
                                        .toLowerCase()
                                        .includes(ethicsSearch.toLowerCase()),
                                  )
                                  .map((iss, i) => (
                                    <motion.div
                                      key={`eth-${i}`}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                    >
                                      <EthicsCard issue={iss} computedSeverity={getSeverity(iss)} />
                                    </motion.div>
                                  ))
                              ) : (
                                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl opacity-60">
                                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase italic">
                                    Full ethical compliance detected.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === "linguistics" && (
                        <motion.div
                          key="tab-linguistics"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                          className="space-y-10"
                        >
                          <div className="space-y-4 mb-8">
                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
                              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                SEVERITY:
                              </span>
                              <div className="flex gap-2 w-full sm:w-auto">
                                {(
                                  ["all", "low", "medium", "high"] as const
                                ).map((sev) => (
                                  <button
                                    key={sev}
                                    onClick={() => setSeverityFilter(sev)}
                                    className={`flex-1 sm:flex-none px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      severityFilter === sev
                                        ? "bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {sev.toUpperCase()}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
                              <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                                LINGUISTIC CATEGORY:
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {(
                                  [
                                    "all",
                                    "idiomatic_expression",
                                    "cultural_context",
                                    "structural_anomaly",
                                    "translation_artifact"
                                  ] as const
                                ).map((cat) => (
                                  <button
                                    key={cat}
                                    onClick={() => setLinguisticCategoryFilter(cat)}
                                    className={`px-3 py-1.5 text-[9px] font-black tracking-widest rounded transition-all border ${
                                      linguisticCategoryFilter === cat
                                        ? "bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20"
                                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                                    }`}
                                  >
                                    {cat === "all"
                                      ? "ALL_CATEGORIES"
                                      : cat.toUpperCase().replace(/_/g, " ")}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-3 mb-6">
                              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-purple-500/20"></span>
                              <label className="text-[10px] text-purple-500 uppercase font-black tracking-widest flex items-center gap-2 group relative cursor-help">
                                <Languages className="w-3 h-3" /> Linguistic Profile Analysis
                                <InfoTooltip text="Evaluates idiomatic consistency, cultural alignment, and sophisticated language markers for authentic writing signatures." />
                              </label>
                              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-purple-500/20"></span>
                            </div>

                            <div className="flex items-center gap-3 mb-4 bg-slate-900/30 p-3 rounded-xl border border-slate-800/80">
                              <Search className="w-3 h-3 text-slate-500" />
                              <input
                                type="text"
                                value={linguisticSearch}
                                onChange={(e) =>
                                  setLinguisticSearch(e.target.value)
                                }
                                placeholder="SEARCH LINGUISTIC NUANCES..."
                                className="bg-transparent border-none focus:ring-0 text-[10px] font-black tracking-widest text-slate-300 placeholder-slate-700 w-full uppercase"
                              />
                            </div>

                            <div className="space-y-4">
                              {report.linguistic_nuances && report.linguistic_nuances
                                .filter(
                                  (iss) =>
                                    severityFilter === "all" ||
                                    getSeverity(iss) === severityFilter,
                                )
                                .filter(
                                  (iss) =>
                                    linguisticCategoryFilter === "all" ||
                                    iss.category === linguisticCategoryFilter,
                                )
                                .filter(
                                  (iss) =>
                                    !linguisticSearch ||
                                    iss.issue
                                      .toLowerCase()
                                      .includes(linguisticSearch.toLowerCase()),
                                ).length > 0 ? (
                                report.linguistic_nuances
                                  .filter(
                                    (iss) =>
                                      severityFilter === "all" ||
                                      getSeverity(iss) === severityFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      linguisticCategoryFilter === "all" ||
                                      iss.category === linguisticCategoryFilter,
                                  )
                                  .filter(
                                    (iss) =>
                                      !linguisticSearch ||
                                      iss.issue
                                        .toLowerCase()
                                        .includes(linguisticSearch.toLowerCase()),
                                  )
                                  .map((iss, i) => (
                                    <motion.div
                                      key={`ling-${i}`}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: i * 0.1 }}
                                    >
                                      <IssueCard issue={iss} computedSeverity={getSeverity(iss)} />
                                    </motion.div>
                                  ))
                              ) : (
                                <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-2xl opacity-60">
                                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase italic">
                                    No linguistic anomalies detected.
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </section>

                {/* Right Panel: Verdict & Meta */}
                <motion.aside
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  className="w-80 border-l border-slate-800 bg-slate-900/40 backdrop-blur-xl p-6 flex flex-col gap-6 overflow-y-auto shrink-0 z-20 border-t lg:border-t-0"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-[1px] flex-1 bg-blue-500/20" />
                      <h3 className="text-[10px] font-black uppercase text-blue-500 tracking-[0.2em] whitespace-nowrap">
                        Audit Verdict
                      </h3>
                      <div className="h-[1px] flex-1 bg-blue-500/20" />
                    </div>
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="bg-slate-950/60 p-6 rounded-2xl border border-blue-500/10 italic text-sm leading-relaxed text-slate-200 shadow-[inset_0_0_20px_rgba(0,0,0,0.4)] relative group"
                    >
                      <div className="absolute top-0 left-6 w-8 h-[2px] bg-blue-500/40" />
                      <Quote className="absolute -top-2 -left-2 w-6 h-6 text-blue-500/20 -rotate-12 transition-transform group-hover:rotate-0" />
                      <p className="relative z-10 font-medium">
                        "{translatedVerdict || report.overall_verdict}"
                      </p>
                    </motion.div>
                  </div>

                  {/* Translation Controls moved to side panel */}
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex flex-col gap-3" id="translation-panel">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                         <Languages className="w-3.5 h-3.5 text-blue-500" />
                         <span className="text-[9px] font-black tracking-widest text-slate-500 uppercase">Localized Audit</span>
                      </div>
                      {translatedVerdict && (
                        <button 
                          onClick={() => { setTranslatedVerdict(null); setTranslatedActions(null); }}
                          className="text-[8px] text-blue-400 font-bold hover:underline"
                        >
                          RESET
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={translationTargetLang}
                        onChange={(e) => setTranslationTargetLang(e.target.value)}
                        className="bg-slate-950 border border-slate-800 text-slate-300 text-[10px] font-black tracking-widest uppercase rounded px-2 py-1.5 outline-none focus:border-blue-500 flex-1 min-w-0"
                      >
                        {LANGUAGES.filter(l => l.code !== "auto").map((l) => (
                          <option key={l.code} value={l.code}>{l.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={handleTranslate}
                        disabled={isTranslating || !translationTargetLang}
                        className="px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 hover:border-blue-500 disabled:bg-slate-900 disabled:text-slate-600 text-blue-400 hover:text-white text-[10px] font-black tracking-widest uppercase rounded transition-all"
                      >
                        {isTranslating ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          "Translate"
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-[1px] flex-1 bg-emerald-500/20" />
                      <h3 className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.2em] whitespace-nowrap">
                        Strategic Actions
                      </h3>
                      <div className="h-[1px] flex-1 bg-emerald-500/20" />
                    </div>
                    <div className="space-y-3">
                      {(translatedActions || report.recommended_actions).map((action, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + (i * 0.1) }}
                          className="flex gap-3 p-4 bg-slate-950/40 border border-slate-900 rounded-xl hover:border-slate-700 transition-colors group"
                        >
                          <div className="w-6 h-6 rounded bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center shrink-0">
                            <Zap className="w-3 h-3 text-emerald-500" />
                          </div>
                          <p className="text-[11px] text-slate-400 group-hover:text-slate-200 transition-colors leading-relaxed font-medium">
                            {action}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-800">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCopyReport}
                      className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border ${
                        copying
                          ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:border-blue-500/50 hover:text-white"
                      }`}
                    >
                      {copying ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          COPIED
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          COPY FULL REPORT
                        </>
                      )}
                    </motion.button>
                  </div>

                  <div className="mt-auto pt-6" id="session-info">
                    <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/50 flex flex-col gap-2 mb-4">
                       <div className="flex justify-between items-center text-[9px] font-black tracking-widest uppercase">
                        <span className="text-slate-500">Audit Pulse</span>
                        <span className="text-emerald-500 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Operational
                        </span>
                      </div>
                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                          className="h-full bg-blue-500/40"
                        />
                      </div>
                      <p className="text-[8px] text-slate-600 font-mono mt-1 uppercase tracking-tighter text-center italic opacity-60">
                        Session ID: {Math.random().toString(36).substring(7).toUpperCase()}
                      </p>
                    </div>
                    
                    <div className="text-[8px] text-slate-700 font-medium px-2 text-center uppercase tracking-normal leading-relaxed opacity-40">
                      Disclaimer: AI-generated analysis exhibits probabilistic outcomes. Verification by certified forensic specialists recommended for critical decisions.
                    </div>
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

const TabNavItem = ({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) => (
  <motion.button
    whileHover={{
      backgroundColor: active ? "rgba(15, 23, 42, 1)" : "rgba(30, 41, 59, 0.3)",
    }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`px-4 py-2 text-[10px] font-bold tracking-widest rounded-md transition-all relative ${
      active
        ? "bg-slate-900 text-blue-400 border border-blue-500/30 shadow-lg"
        : "text-slate-600 hover:text-slate-300"
    }`}
  >
    {active && (
      <motion.div
        layoutId="activeTab"
        className="absolute inset-0 bg-white/5 rounded-md"
        initial={false}
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
      />
    )}
    <span className="relative z-10">{label}</span>
  </motion.button>
);
