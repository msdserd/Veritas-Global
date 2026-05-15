const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace('<header className="h-16 md:h-20 border-b border-white/5 px-4 md:px-8 flex items-center justify-between shrink-0 relative z-20 overflow-x-auto custom-scrollbar">', '<header className="h-16 md:h-20 border-b border-white/5 px-4 md:px-8 flex items-center justify-between shrink-0 relative z-20 overflow-x-auto custom-scrollbar print:hidden">');

code = code.replace('<div className="lg:col-span-4 flex flex-col gap-6">', '<div className="lg:col-span-4 flex flex-col gap-6 print:hidden">');

fs.writeFileSync('src/App.tsx', code);
