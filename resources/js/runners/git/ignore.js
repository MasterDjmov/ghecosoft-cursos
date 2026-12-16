// Los patrones de .gitignore (D143).
export function parseIgnore(text, folder = '') {
    return String(text ?? '').split('\n').map((l) => l.replace(/\r$/, '').replace(/(?<!\\)\s+$/, '')).filter((l) => l && !l.startsWith('#')).map((line) => {
        const negated = line.startsWith('!');
        let pattern = negated ? line.slice(1) : line.replace(/^\\([!#])/, '$1');
        const onlyFolders = pattern.endsWith('/');
        pattern = pattern.replace(/\/$/, '');
        const anchored = pattern.includes('/');
        return { negated, onlyFolders, regex: new RegExp(`^${folder}${anchored ? '' : '(?:.*/)?'}${globSource(pattern.replace(/^\//, ''))}$`) };
    });
}

export function globSource(pattern) {
    return pattern.replace(/\*\*\/|\/\*\*|\*\*|\*|\?|\[[^\]]+\]|[.+^${}()|\\]/g, (t) => {
        if (t === '**/') return '(?:.*/)?';
        if (t === '/**') return '/.*';
        if (t === '**') return '.*';
        if (t === '*') return '[^/]*';
        if (t === '?') return '[^/]';
        return t.startsWith('[') ? t.replace('[!', '[^') : `\\${t}`;
    });
}

/** Un archivo se ignora si lo dice la última regla que lo nombra, o si se ignora una carpeta que lo contiene. */
export function isIgnored(rules, path) {
    const pieces = path.split('/');
    for (let i = 1; i <= pieces.length; i++) {
        const part = pieces.slice(0, i).join('/');
        let ignored = false;
        for (const rule of rules) if ((!rule.onlyFolders || i < pieces.length) && rule.regex.test(part)) ignored = !rule.negated;
        if (ignored) return true;
    }
    return false;
}
