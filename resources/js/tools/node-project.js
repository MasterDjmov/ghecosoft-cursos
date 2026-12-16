// Un proyecto de Node (D142) en un solo texto, para guardarlo en Mis prácticas: cada archivo empieza con un renglón
// «===== nombre =====». El primero es el que se ejecuta. Los .http son los pedidos.
const MARK = /^=====[ \t]+(\S+)[ \t]+=====[ \t]*$/;

export function splitProject(text) {
    const files = [];
    for (const line of String(text ?? '').replace(/\r/g, '').split('\n')) {
        const m = line.match(MARK);
        if (m) files.push({ name: m[1], lines: [] });
        else if (files.length) files.at(-1).lines.push(line);
        else if (line.trim()) files.push({ name: 'index.js', lines: [line] });
    }
    return files.map(({ name, lines }) => ({ name, text: lines.join('\n').replace(/\n+$/, '') }));
}

export const joinProject = (files) => files.map(({ name, text }) => `===== ${name} =====\n${text.replace(/\n+$/, '')}\n`).join('\n');

/** Un nombre de archivo que se puede agregar, o por qué no. */
export function nameProblem(name, files) {
    if (!/^[\w.-]+(\/[\w.-]+)*$/.test(name) || /(^|\/)\.\.?(\/|$)/.test(name)) return 'El nombre lleva letras, números, guiones y puntos (y / para una carpeta).';
    if (!/(^|\/)\.env$|\.(js|json|sql|http|txt|md)$/.test(name)) return 'Tiene que terminar en .js, .json, .sql, .http o .txt (o llamarse .env).';
    if (files.some((f) => f.name === name)) return `Ya hay un archivo ${name}.`;
    return null;
}
