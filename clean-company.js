const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'client', 'src', 'pages', 'Company.jsx');
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/style=\{\{ background: 'var\(--color-bg\)' \}\}/g, "className=\"bg-[var(--theme-bg)] text-[var(--theme-text-primary)]\"");
content = content.replace(/style=\{\{ background: 'rgba\(8,8,15,0\.85\)', backdropFilter: 'blur\(20px\)' \}\}/g, "className=\"glass\"");
content = content.replace(/className="min-h-screen"/g, "className=\"min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)]\"");
content = content.replace(/text-white/g, "text-[var(--theme-text-primary)]");
content = content.replace(/border-white\/\[0\.08\]/g, "border-[var(--theme-border)]");
content = content.replace(/border-white\/\[0\.06\]/g, "border-[var(--theme-border)]");
content = content.replace(/bg-white\/\[0\.02\]/g, "bg-[var(--theme-surface)]/50");
content = content.replace(/bg-white\/\[0\.03\]/g, "bg-[var(--theme-surface)]/70");
content = content.replace(/bg-white\/\[0\.05\]/g, "bg-[var(--theme-surface)]");
content = content.replace(/bg-white\/\[0\.06\]/g, "bg-[var(--theme-surface)]");
content = content.replace(/bg-white\/\[0\.08\]/g, "bg-[var(--theme-surface)]");
content = content.replace(/bg-white\/5/g, "bg-[var(--theme-surface)]");
content = content.replace(/bg-white\/10/g, "bg-[var(--theme-surface-2)]");
content = content.replace(/border-white\/10/g, "border-[var(--theme-border)]");
content = content.replace(/bg-black\/20/g, "bg-[var(--theme-surface-2)]/30");
content = content.replace(/shadow-black\/20/g, "shadow-sm");

fs.writeFileSync(file, content, 'utf8');
console.log('Cleaned up Company.jsx!');
