const fs = require('fs');
const path = require('path');

const dirs = [
    path.join(__dirname, 'client', 'src', 'pages'),
    path.join(__dirname, 'client', 'src', 'components')
];

let map = {
    'bg-gray-950': 'bg-[var(--theme-bg)]',
    'bg-gray-900': 'bg-[var(--theme-surface)]',
    'bg-gray-800': 'bg-[var(--theme-surface-2)]',
    'border-gray-800': 'border-[var(--theme-border)]',
    'border-gray-700': 'border-[var(--theme-border-strong)]',
    'border-gray-600': 'border-[var(--theme-border)]',
    'text-gray-100': 'text-[var(--theme-text-primary)]',
    'text-gray-200': 'text-[var(--theme-text-primary)]',
    'text-gray-300': 'text-[var(--theme-text-secondary)]',
    'text-gray-400': 'text-[var(--theme-text-secondary)]',
    'text-gray-500': 'text-[var(--theme-text-muted)]',
};

dirs.forEach(dir => {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(file => {
        if (file.endsWith('.jsx')) {
            const filePath = path.join(dir, file);
            let content = fs.readFileSync(filePath, 'utf8');
            let original = content;

            for (const [key, value] of Object.entries(map)) {
                const regex = new RegExp(`(?<![\\w-])${key}(?![\\w-])`, 'g');
                content = content.replace(regex, value);
            }

            if (content !== original) {
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Updated ${file}`);
            }
        }
    });
});
console.log('Theme CSS variable migration complete!');
