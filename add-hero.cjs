const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const heroGraphic = `
                <div className="w-full max-w-5xl flex flex-col gap-8 relative z-10">
                  {/* Hero Graphic */}
                  <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none" />
                  <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-600/10 blur-[100px] rounded-full pointer-events-none" />

                  <div className="text-center mb-2 relative z-10 flex flex-col items-center">
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="w-24 h-24 rounded-3xl bg-slate-900/80 border border-blue-500/30 flex items-center justify-center mb-8 shadow-[0_0_80px_rgba(59,130,246,0.3)] relative overflow-hidden backdrop-blur-md"
                    >
                      <div className="absolute inset-0 bg-blue-500/10 animate-pulse" />
                      <ShieldCheck className="w-12 h-12 text-blue-400 relative z-10" />
                      <div className="absolute inset-0 rounded-3xl border border-blue-400/50 animate-ping opacity-20" style={{ animationDuration: '3s' }} />
                    </motion.div>

                    <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-emerald-400 to-purple-500 mb-4 tracking-tighter drop-shadow-sm">
                      VERITAS FORENSIC ENGINE
                    </h1>
                    <p className="text-sm md:text-base text-slate-400/90 max-w-2xl mx-auto font-medium leading-relaxed">
                      Initialize deep-scan algorithms to detect hallucinated facts, structural anomalies, and synthetic logic in generated text. Ensure document integrity with military-grade AI analysis.
                    </p>
                  </div>
`;

code = code.replace('<div className="w-full max-w-4xl flex flex-col gap-6">', heroGraphic);
fs.writeFileSync('src/App.tsx', code);
